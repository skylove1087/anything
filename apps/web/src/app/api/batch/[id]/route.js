import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const [job] = await sql`
      SELECT bj.*, p.name as project_name
      FROM batch_jobs bj
      JOIN projects p ON p.id = bj.project_id
      WHERE bj.id = ${params.id}
    `;
    if (!job) return Response.json({ error: "Job not found" }, { status: 404 });
    return Response.json({ job });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to fetch job" }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const { status, progress, currentStep, outputUrl, errorMessage } =
      await request.json();

    const setClauses = ["updated_at = NOW()"];
    const values = [];
    let idx = 1;

    if (status !== undefined) {
      setClauses.push(`status = $${idx++}`);
      values.push(status);
    }
    if (progress !== undefined) {
      setClauses.push(`progress = $${idx++}`);
      values.push(progress);
    }
    if (currentStep !== undefined) {
      setClauses.push(`current_step = $${idx++}`);
      values.push(currentStep);
    }
    if (outputUrl !== undefined) {
      setClauses.push(`output_url = $${idx++}`);
      values.push(outputUrl);
    }
    if (errorMessage !== undefined) {
      setClauses.push(`error_message = $${idx++}`);
      values.push(errorMessage);
    }

    values.push(params.id);
    const query = `UPDATE batch_jobs SET ${setClauses.join(", ")} WHERE id = $${idx} RETURNING *`;
    const result = await sql(query, values);

    return Response.json({ job: result[0] });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Failed to update job" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await sql`DELETE FROM batch_jobs WHERE id = ${params.id}`;
    return Response.json({ success: true });
  } catch (err) {
    return Response.json({ error: "Failed to delete job" }, { status: 500 });
  }
}
