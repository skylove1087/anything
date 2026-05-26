import sql from "@/app/api/utils/sql";
import { upload } from "@/app/api/utils/upload";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const predictionId = searchParams.get('predictionId');
    const sceneId = searchParams.get('sceneId');

    if (!predictionId) {
      return Response.json({ error: 'predictionId required' }, { status: 400 });
    }

    if (!process.env.REPLICATE_API_KEY) {
      return Response.json({ error: 'No REPLICATE_API_KEY' }, { status: 400 });
    }

    const res = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
      headers: { Authorization: `Bearer ${process.env.REPLICATE_API_KEY}` },
    });

    if (!res.ok) {
      return Response.json({ error: 'Replicate API error' }, { status: 500 });
    }

    const prediction = await res.json();
    const status = prediction.status; // 'starting' | 'processing' | 'succeeded' | 'failed' | 'canceled'

    let videoUrl = null;

    if (status === 'succeeded' && prediction.output) {
      // output is usually an array of URLs or a single URL
      const rawUrl = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
      videoUrl = rawUrl;

      // Update scene in DB if sceneId provided
      if (sceneId) {
        const parsedId = parseInt(sceneId);
        if (!isNaN(parsedId)) {
          await sql`
            UPDATE scenes SET video_url = ${videoUrl}, status = 'complete',
              is_generating = false, generation_step = 'Hoàn Thành (Replicate)', updated_at = NOW()
            WHERE id = ${parsedId}
          `;
        }
      }
    } else if (status === 'failed' || status === 'canceled') {
      if (sceneId) {
        const parsedId = parseInt(sceneId);
        if (!isNaN(parsedId)) {
          await sql`
            UPDATE scenes SET status = 'error', is_generating = false, updated_at = NOW()
            WHERE id = ${parsedId}
          `;
        }
      }
    }

    return Response.json({ status, videoUrl, logs: prediction.logs });
  } catch (err) {
    console.error(err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
