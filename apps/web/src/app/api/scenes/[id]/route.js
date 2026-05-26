import sql from "@/app/api/utils/sql";

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { script, videoPrompt, duration, cameraMovement, shotType, audioUrl, videoUrl, subtitles, status } = body;

    const [scene] = await sql`
      UPDATE scenes SET
        script = COALESCE(${script ?? null}, script),
        video_prompt = COALESCE(${videoPrompt ?? null}, video_prompt),
        duration_seconds = COALESCE(${duration ?? null}, duration_seconds),
        camera_movement = COALESCE(${cameraMovement ?? null}, camera_movement),
        shot_type = COALESCE(${shotType ?? null}, shot_type),
        audio_url = COALESCE(${audioUrl ?? null}, audio_url),
        video_url = COALESCE(${videoUrl ?? null}, video_url),
        subtitles = COALESCE(${subtitles ? JSON.stringify(subtitles) : null}, subtitles),
        status = COALESCE(${status ?? null}, status),
        updated_at = NOW()
      WHERE id = ${parseInt(id)}
      RETURNING *
    `;
    return Response.json({ scene });
  } catch (err) {
    console.error(err);
    return Response.json({ error: 'Failed to update scene' }, { status: 500 });
  }
}
