import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const projectId = url.searchParams.get("projectId");
    if (!projectId)
      return Response.json({ error: "projectId required" }, { status: 400 });

    const characters =
      await sql`SELECT * FROM characters WHERE project_id = ${projectId} ORDER BY created_at`;
    return Response.json({ characters });
  } catch (err) {
    return Response.json(
      { error: "Failed to fetch characters" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      projectId,
      name,
      gender,
      ageRange,
      description,
      referenceImageUrl,
      promptModifiers,
      characterSheet,
    } = body;

    const [character] = await sql`
      INSERT INTO characters (project_id, name, gender, age_range, description, reference_image_url, prompt_modifiers, character_sheet)
      VALUES (${projectId}, ${name}, ${gender || "neutral"}, ${ageRange || "adult"}, ${description || ""}, ${referenceImageUrl || null}, ${promptModifiers || ""}, ${JSON.stringify(characterSheet || {})})
      RETURNING *
    `;
    return Response.json({ character });
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Failed to create character" },
      { status: 500 },
    );
  }
}
