import {
  getProviderStatus,
  chatCompletion,
  generateImage,
  parseAIJson,
} from "@/app/api/utils/ai";

// GET /api/ai - Kiểm tra trạng thái tất cả providers
export async function GET() {
  const status = getProviderStatus();
  return Response.json({
    providers: status,
    timestamp: new Date().toISOString(),
  });
}

// POST /api/ai - Test nhanh một provider
export async function POST(request) {
  try {
    const { action = "chat", provider = "auto", prompt } = await request.json();

    if (action === "chat") {
      const start = Date.now();
      const result = await chatCompletion({
        systemPrompt: "Trả lời ngắn gọn bằng tiếng Việt.",
        userMessage:
          prompt ||
          'Trả về JSON: {"status":"ok","nha_cung_cap":"<tên provider>","tin_nhan":"Kết nối thành công!"}',
        temperature: 0.1,
        maxTokens: 150,
        jsonMode: true,
        provider,
      });
      return Response.json({
        success: true,
        provider,
        latency_ms: Date.now() - start,
        result,
      });
    }

    if (action === "image") {
      const start = Date.now();
      const { url, provider: usedProvider } = await generateImage({
        prompt:
          prompt || "A futuristic cityscape at night, neon lights, cinematic",
      });
      return Response.json({
        success: true,
        provider: usedProvider,
        latency_ms: Date.now() - start,
        imageUrl: url,
      });
    }

    return Response.json(
      { error: "action không hợp lệ. Dùng: chat | image" },
      { status: 400 },
    );
  } catch (err) {
    return Response.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}
