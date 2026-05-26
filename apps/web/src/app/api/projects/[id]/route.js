import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const [project] = await sql`SELECT * FROM projects WHERE id = ${id}`;
    if (!project) return Response.json({ error: "Not found" }, { status: 404 });

    const scenes =
      await sql`SELECT * FROM scenes WHERE project_id = ${id} ORDER BY scene_number`;
    const characters =
      await sql`SELECT * FROM characters WHERE project_id = ${id} ORDER BY created_at`;
    const batchJobs =
      await sql`SELECT * FROM batch_jobs WHERE project_id = ${id} ORDER BY created_at DESC LIMIT 10`;

    return Response.json({ project, scenes, characters, batchJobs });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to fetch project" }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { name, genre, aspectRatio, status, backgroundMusicUrl } = body;

    const setClauses = [];
    const values = [];
    let idx = 1;

    if (name !== undefined) {
      setClauses.push(`name = $${idx++}`);
      values.push(name);
    }
    if (genre !== undefined) {
      setClauses.push(`genre = $${idx++}`);
      values.push(genre);
    }
    if (aspectRatio !== undefined) {
      setClauses.push(`aspect_ratio = $${idx++}`);
      values.push(aspectRatio);
    }
    if (status !== undefined) {
      setClauses.push(`status = $${idx++}`);
      values.push(status);
    }
    if (backgroundMusicUrl !== undefined) {
      setClauses.push(`background_music_url = $${idx++}`);
      values.push(backgroundMusicUrl);
    }

    setClauses.push(`updated_at = NOW()`);
    values.push(id);

    const query = `UPDATE projects SET ${setClauses.join(", ")} WHERE id = $${idx} RETURNING *`;
    const result = await sql(query, values);
    return Response.json({ project: result[0] });
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Failed to update project" },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await sql`DELETE FROM projects WHERE id = ${params.id}`;
    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Failed to delete project" },
      { status: 500 },
    );
  }
}
