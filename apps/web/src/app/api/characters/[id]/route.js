import sql from "@/app/api/utils/sql";

export async function PATCH(request, { params }) {
  try {
    const body = await request.json();
    const {
      name,
      gender,
      ageRange,
      description,
      referenceImageUrl,
      promptModifiers,
      characterSheet,
    } = body;

    const setClauses = [];
    const values = [];
    let idx = 1;

    if (name !== undefined) {
      setClauses.push(`name = $${idx++}`);
      values.push(name);
    }
    if (gender !== undefined) {
      setClauses.push(`gender = $${idx++}`);
      values.push(gender);
    }
    if (ageRange !== undefined) {
      setClauses.push(`age_range = $${idx++}`);
      values.push(ageRange);
    }
    if (description !== undefined) {
      setClauses.push(`description = $${idx++}`);
      values.push(description);
    }
    if (referenceImageUrl !== undefined) {
      setClauses.push(`reference_image_url = $${idx++}`);
      values.push(referenceImageUrl);
    }
    if (promptModifiers !== undefined) {
      setClauses.push(`prompt_modifiers = $${idx++}`);
      values.push(promptModifiers);
    }
    if (characterSheet !== undefined) {
      setClauses.push(`character_sheet = $${idx++}`);
      values.push(JSON.stringify(characterSheet));
    }

    if (setClauses.length === 0)
      return Response.json({ error: "No fields to update" }, { status: 400 });

    values.push(params.id);
    const query = `UPDATE characters SET ${setClauses.join(", ")} WHERE id = $${idx} RETURNING *`;
    const result = await sql(query, values);
    return Response.json({ character: result[0] });
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Failed to update character" },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await sql`DELETE FROM characters WHERE id = ${params.id}`;
    return Response.json({ success: true });
  } catch (err) {
    return Response.json(
      { error: "Failed to delete character" },
      { status: 500 },
    );
  }
}
