import sql from "@/app/api/utils/sql";
import { chatCompletion, parseAIJson } from "@/app/api/utils/ai";

export async function POST(request) {
  try {
    const { projectId, scripts: clientScripts } = await request.json();

    let scriptsToAnalyze = clientScripts;

    if (!scriptsToAnalyze && projectId) {
      const parsedId = parseInt(projectId);
      if (!isNaN(parsedId)) {
        const scenes = await sql`
          SELECT script 
          FROM scenes 
          WHERE project_id = ${parsedId} 
          ORDER BY scene_number ASC
        `;
        scriptsToAnalyze = scenes.map((s) => s.script).filter(Boolean);
      }
    }

    if (!scriptsToAnalyze || scriptsToAnalyze.length === 0) {
      return Response.json(
        { error: "Không tìm thấy kịch bản cảnh quay nào để phân tích AI" },
        { status: 400 },
      );
    }

    const mergedScript = scriptsToAnalyze.join("\n\n");

    const systemPrompt = `You are an expert social media marketer and SEO copywriter.
Analyze the provided video scripts in sequential order.
Generate highly compelling metadata optimized for TikTok, Instagram Reels, YouTube Shorts, and SEO.

You MUST respond ONLY with a raw JSON object matching the following structure exactly (do not wrap in markdown \`\`\`json blocks):
{
  "title": "A highly engaging, click-worthy, SEO-optimized title under 70 characters.",
  "caption": "A viral social media caption. Use emojis, emotional hooks, a summary, clear line breaks, and an engaging call-to-action.",
  "hashtags": ["list", "of", "5", "to", "8", "trending", "relevant", "hashtags", "without", "hash", "symbol"]
}

Your output MUST be a valid JSON object. Do not write any other conversational text before or after the JSON.`;

    const userMessage = `Here are the scripts of my video scenes:\n\n${mergedScript}`;

    console.log("[AI Metadata] Analyzing kịch bản...");
    const aiResponse = await chatCompletion({
      systemPrompt,
      userMessage,
      jsonMode: true,
      temperature: 0.8,
    });

    const metadata = parseAIJson(aiResponse);

    return Response.json({ metadata });
  } catch (err) {
    console.error("Lỗi sinh Metadata AI:", err);
    return Response.json(
      { error: err.message || "Tạo metadata thất bại" },
      { status: 500 },
    );
  }
}
