import { getProviderStatus, chatCompletion } from "@/app/api/utils/ai";

export async function GET() {
  const status = getProviderStatus();
  return Response.json({
    providers: status,
    timestamp: new Date().toISOString(),
  });
}

export async function POST(request) {
  try {
    const { provider = "auto" } = await request.json();
    const start = Date.now();

    const result = await chatCompletion({
      systemPrompt: "Bạn là trợ lý hữu ích. Trả lời ngắn gọn bằng tiếng Việt.",
      userMessage:
        'Trả về JSON: {"status":"ok","message":"Kết nối thành công"}',
      temperature: 0.1,
      maxTokens: 100,
      jsonMode: true,
      provider,
    });

    const latency = Date.now() - start;
    return Response.json({
      success: true,
      provider,
      latency_ms: latency,
      response: result.slice(0, 200),
    });
  } catch (err) {
    return Response.json(
      { success: false, error: err.message },
      { status: 500 },
    );
  }
}
