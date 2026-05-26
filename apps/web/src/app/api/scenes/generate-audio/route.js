import sql from "@/app/api/utils/sql";
import { upload } from "@/app/api/utils/upload";

export async function POST(request) {
  try {
    const { sceneId, script, voice, speed, elevenlabsVoiceId } =
      await request.json();

    if (!process.env.OPENAI_API_KEY && !process.env.ELEVENLABS_API_KEY) {
      return Response.json(
        { error: "No TTS API key configured" },
        { status: 400 },
      );
    }

    let audioBuffer;

    // Prefer ElevenLabs if key is available
    if (process.env.ELEVENLABS_API_KEY && elevenlabsVoiceId) {
      const elResponse = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${elevenlabsVoiceId}`,
        {
          method: "POST",
          headers: {
            "xi-api-key": process.env.ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: script,
            model_id: "eleven_multilingual_v2",
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.75,
              style: 0.5,
              use_speaker_boost: true,
            },
          }),
        },
      );

      if (elResponse.ok) {
        audioBuffer = await elResponse.arrayBuffer();
      }
    }

    // Fallback to OpenAI TTS
    if (!audioBuffer && process.env.OPENAI_API_KEY) {
      const ttsResponse = await fetch(
        "https://api.openai.com/v1/audio/speech",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: "tts-1-hd",
            input: script,
            voice: voice || "alloy",
            speed: speed || 1.0,
            response_format: "mp3",
          }),
        },
      );

      if (!ttsResponse.ok) {
        const errText = await ttsResponse.text();
        console.error("OpenAI TTS error:", errText);
        return Response.json(
          { error: "TTS generation failed" },
          { status: 500 },
        );
      }

      audioBuffer = await ttsResponse.arrayBuffer();
    }

    if (!audioBuffer) {
      return Response.json(
        { error: "No TTS provider available" },
        { status: 500 },
      );
    }

    // Convert to base64 and upload
    const base64 = Buffer.from(audioBuffer).toString("base64");
    const { url, error: uploadError } = await upload({
      base64: `data:audio/mp3;base64,${base64}`,
    });

    if (uploadError) {
      return Response.json({ error: uploadError }, { status: 500 });
    }

    // Generate word-level subtitles using Whisper
    let subtitles = [];
    if (process.env.OPENAI_API_KEY && audioBuffer) {
      try {
        const formData = new FormData();
        const blob = new Blob([audioBuffer], { type: "audio/mp3" });
        formData.append("file", blob, "audio.mp3");
        formData.append("model", "whisper-1");
        formData.append("response_format", "verbose_json");
        formData.append("timestamp_granularities[]", "word");

        const whisperResponse = await fetch(
          "https://api.openai.com/v1/audio/transcriptions",
          {
            method: "POST",
            headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
            body: formData,
          },
        );

        if (whisperResponse.ok) {
          const whisperData = await whisperResponse.json();
          subtitles = (whisperData.words || []).map((w) => ({
            text: w.word,
            start: w.start,
            end: w.end,
          }));
        }
      } catch (whisperErr) {
        console.error("Whisper error (non-critical):", whisperErr);
      }
    }

    // Update scene in database
    if (sceneId) {
      const parsedId = parseInt(sceneId);
      if (!isNaN(parsedId)) {
        await sql`
          UPDATE scenes 
          SET audio_url = ${url}, subtitles = ${JSON.stringify(subtitles)}, 
              generation_step = 'Audio Complete', updated_at = NOW()
          WHERE id = ${parsedId}
        `;
      }
    }

    return Response.json({ audioUrl: url, subtitles });
  } catch (err) {
    console.error("Audio generation error:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
