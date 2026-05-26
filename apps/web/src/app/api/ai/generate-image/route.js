import { generateImage } from "@/app/api/utils/ai";
import { upload } from "@/app/api/utils/upload";

export async function POST(request) {
  try {
    const { prompt, size = "1024x1024", sceneId } = await request.json();

    if (!prompt) {
      return Response.json({ error: "Thiếu prompt" }, { status: 400 });
    }

    // Thêm hậu tố chất lượng cho prompt
    const enhancedPrompt = `${prompt}, cinematic quality, 4K ultra detailed, professional photography, dramatic lighting`;

    const { url: imageUrl, provider } = await generateImage({
      prompt: enhancedPrompt,
      size,
    });

    // Upload ảnh lên CDN của platform
    let finalUrl = imageUrl;
    if (imageUrl && !imageUrl.startsWith("http")) {
      // Base64 → upload
      const { url: cdnUrl, error } = await upload({ base64: imageUrl });
      if (!error && cdnUrl) finalUrl = cdnUrl;
    }

    return Response.json({
      imageUrl: finalUrl,
      provider,
      prompt: enhancedPrompt,
    });
  } catch (err) {
    console.error("Lỗi tạo ảnh:", err);
    return Response.json(
      { error: err.message || "Tạo ảnh thất bại" },
      { status: 500 },
    );
  }
}
