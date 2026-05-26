import sql from "@/app/api/utils/sql";
import { generateImage, getAvailableProviders } from "@/app/api/utils/ai";
import { upload } from "@/app/api/utils/upload";

export async function POST(request) {
  try {
    const { sceneId, videoPrompt, characterModifiers, aspectRatio, duration } =
      await request.json();

    // Cập nhật trạng thái
    if (sceneId) {
      await sql`
        UPDATE scenes SET is_generating = true, generation_step = 'Đang Tạo Video', status = 'generating', updated_at = NOW()
        WHERE id = ${sceneId}
      `;
    }

    const fullPrompt = characterModifiers
      ? `${videoPrompt}, ${characterModifiers}, cinematic quality, 8k resolution, film grain, professional color grading`
      : `${videoPrompt}, cinematic quality, 8k resolution, film grain, professional color grading`;

    const providers = getAvailableProviders();

    // ── Bước 1: Proxy → Gemini → OpenAI (tạo ảnh cảnh) ──────────────────────
    if (providers.any) {
      try {
        const size =
          aspectRatio === "9:16"
            ? "1024x1792"
            : aspectRatio === "1:1"
              ? "1024x1024"
              : "1792x1024";

        const { url: rawUrl, provider } = await generateImage({
          prompt: fullPrompt,
          size,
        });
        let finalUrl = rawUrl;

        // Upload base64 lên CDN nếu cần
        if (rawUrl?.startsWith("data:")) {
          const { url: cdnUrl, error } = await upload({ base64: rawUrl });
          if (!error && cdnUrl) finalUrl = cdnUrl;
        }

        if (finalUrl) {
          if (sceneId) {
            await sql`
              UPDATE scenes SET video_url = ${finalUrl}, is_generating = false,
                  status = 'complete', generation_step = 'Hoàn Thành', updated_at = NOW()
              WHERE id = ${sceneId}
            `;
          }
          return Response.json({
            videoUrl: finalUrl,
            provider,
            type: "image",
            message: `Tạo cảnh thành công qua ${provider}`,
          });
        }
      } catch (imgErr) {
        console.warn(
          "[Video Gen] Image generation thất bại, thử Replicate:",
          imgErr.message,
        );
      }
    }

    // ── Bước 2: Replicate fallback ────────────────────────────────────────────
    if (!process.env.REPLICATE_API_KEY) {
      if (sceneId) {
        await sql`UPDATE scenes SET is_generating = false, status = 'error', updated_at = NOW() WHERE id = ${sceneId}`;
      }
      return Response.json(
        {
          error:
            "Không có provider nào khả dụng. Cần ULTRA_PROXY_KEY, GEMINI_API_KEY, OPENAI_API_KEY hoặc REPLICATE_API_KEY",
        },
        { status: 400 },
      );
    }

    const replicateResponse = await fetch(
      "https://api.replicate.com/v1/predictions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.REPLICATE_API_KEY}`,
        },
        body: JSON.stringify({
          version:
            "stability-ai/stable-video-diffusion:3f0457e4619daac51203dedb472816fd4af51f3149fa7a9e0b5ffcf1b8172438",
          input: {
            prompt: fullPrompt,
            num_frames: Math.min((duration || 5) * 8, 25),
            fps: 8,
            width: aspectRatio === "9:16" ? 576 : 1024,
            height: aspectRatio === "9:16" ? 1024 : 576,
            motion_bucket_id: 127,
            cond_aug: 0.02,
            decoding_t: 7,
            num_inference_steps: 25,
          },
        }),
      },
    );

    if (!replicateResponse.ok) {
      const errText = await replicateResponse.text();
      console.error("Replicate error:", errText);
      if (sceneId) {
        await sql`UPDATE scenes SET is_generating = false, status = 'error', updated_at = NOW() WHERE id = ${sceneId}`;
      }
      return Response.json(
        { error: "Tạo video Replicate thất bại" },
        { status: 500 },
      );
    }

    const prediction = await replicateResponse.json();
    return Response.json({
      predictionId: prediction.id,
      status: prediction.status,
      provider: "replicate",
      message: "Đã khởi động Replicate. Kiểm tra trạng thái sau.",
    });
  } catch (err) {
    console.error("Lỗi tạo video:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
