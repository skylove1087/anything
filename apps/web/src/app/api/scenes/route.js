import sql from "@/app/api/utils/sql";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      projectId,
      sceneNumber,
      script,
      videoPrompt,
      cameraMovement,
      shotType,
      characterId,
      duration,
    } = body;

    const [scene] = await sql`
      INSERT INTO scenes (project_id, scene_number, script, video_prompt, camera_movement, shot_type, character_id, duration_seconds)
      VALUES (${projectId}, ${sceneNumber}, ${script || ""}, ${videoPrompt || ""}, ${cameraMovement || "static"}, ${shotType || "medium"}, ${characterId || null}, ${duration || 5})
      RETURNING *
    `;
    return Response.json({ scene });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to create scene" }, { status: 500 });
  }
}
