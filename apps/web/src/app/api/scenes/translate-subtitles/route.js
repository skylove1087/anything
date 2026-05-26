import sql from "@/app/api/utils/sql";
import { chatCompletion, parseAIJson } from "@/app/api/utils/ai";

export async function POST(request) {
  try {
    const { sceneId, subtitles: clientSubtitles, targetLanguage } = await request.json();

    if (!targetLanguage) {
      return Response.json(
        { error: "Ngôn ngữ mục tiêu (targetLanguage) là bắt buộc" },
        { status: 400 },
      );
    }

    let subtitlesToTranslate = clientSubtitles;
    let sceneRow = null;

    if (!subtitlesToTranslate && sceneId) {
      const parsedId = parseInt(sceneId);
      if (!isNaN(parsedId)) {
        const rows = await sql`SELECT * FROM scenes WHERE id = ${parsedId}`;
        if (rows.length > 0) {
          sceneRow = rows[0];
          const dbSubtitles = sceneRow.subtitles;
          if (dbSubtitles) {
            if (typeof dbSubtitles === "string") {
              subtitlesToTranslate = JSON.parse(dbSubtitles);
            } else {
              subtitlesToTranslate = dbSubtitles;
            }
          }
        }
      }
    }

    if (!subtitlesToTranslate || !Array.isArray(subtitlesToTranslate) || subtitlesToTranslate.length === 0) {
      return Response.json(
        { error: "Cảnh quay chưa có phụ đề. Vui lòng tạo giọng đọc (Audio) trước để Whisper tạo phụ đề gốc." },
        { status: 400 },
      );
    }

    const systemPrompt = `You are an expert video subtitling translator. You translate subtitle text precisely while maintaining natural flow.
You will receive a JSON array of subtitle items, each with "text" (string), "start" (number, in seconds), and "end" (number, in seconds).

Your CRITICAL tasks:
1. Translate ONLY the "text" field of each item into "${targetLanguage}".
2. You MUST keep the "start" and "end" times EXACTLY the same. Do NOT modify any numerical values.
3. Do NOT add, merge, or delete any subtitle items. The array length of your output MUST match the input exactly.
4. Output ONLY a valid JSON array matching the input structure. Do not include markdown code block formats (e.g. \`\`\`json) or any conversational text.`;

    const userMessage = JSON.stringify(subtitlesToTranslate);

    console.log(`[AI Subtitles] Translating to ${targetLanguage}...`);
    const aiResponse = await chatCompletion({
      systemPrompt,
      userMessage,
      jsonMode: true,
      temperature: 0.3, // Low temperature for maximum format integrity and translation fidelity
    });

    const translatedSubtitles = parseAIJson(aiResponse);

    if (!Array.isArray(translatedSubtitles)) {
      throw new Error("AI không trả về đúng định dạng danh sách phụ đề.");
    }

    // Save back to DB if sceneId is provided
    if (sceneId && sceneRow) {
      const parsedId = parseInt(sceneId);
      await sql`
        UPDATE scenes 
        SET subtitles = ${JSON.stringify(translatedSubtitles)}, updated_at = NOW()
        WHERE id = ${parsedId}
      `;
    }

    return Response.json({ subtitles: translatedSubtitles });
  } catch (err) {
    console.error("Lỗi dịch phụ đề:", err);
    return Response.json(
      { error: err.message || "Dịch phụ đề thất bại" },
      { status: 500 },
    );
  }
}
