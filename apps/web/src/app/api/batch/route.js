import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const projectId = url.searchParams.get("projectId");

    let jobs;
    if (projectId) {
      jobs = await sql`
        SELECT bj.*, p.name as project_name, p.genre
        FROM batch_jobs bj
        JOIN projects p ON p.id = bj.project_id
        WHERE bj.project_id = ${projectId}
        ORDER BY bj.created_at DESC
      `;
    } else {
      jobs = await sql`
        SELECT bj.*, p.name as project_name, p.genre
        FROM batch_jobs bj
        JOIN projects p ON p.id = bj.project_id
        ORDER BY bj.created_at DESC
        LIMIT 20
      `;
    }

    return Response.json({ jobs });
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Failed to fetch batch jobs" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const { projectId, name, renderSettings } = await request.json();

    // Count scenes for this project
    const [{ count }] =
      await sql`SELECT COUNT(*) as count FROM scenes WHERE project_id = ${projectId}`;

    const [job] = await sql`
      INSERT INTO batch_jobs (project_id, name, status, progress, current_step, total_scenes, completed_scenes, render_settings)
      VALUES (${projectId}, ${name || "Batch Export"}, 'queued', 0, 'Initializing...', ${parseInt(count)}, 0, ${JSON.stringify(renderSettings || {})})
      RETURNING *
    `;

    // Start async processing simulation (in real app, this would trigger a background worker)
    simulateBatchProgress(job.id);

    return Response.json({ job });
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Failed to start batch job" },
      { status: 500 },
    );
  }
}

// Simulated batch progress for demo (replace with real BullMQ/worker in production)
async function simulateBatchProgress(jobId) {
  const steps = [
    { step: "Fetching scenes & assets", progress: 5, delay: 2000 },
    { step: "Generating AI voiceovers", progress: 15, delay: 3000 },
    { step: "Processing audio tracks", progress: 25, delay: 2500 },
    { step: "Generating video — Scene 1/4", progress: 35, delay: 4000 },
    { step: "Generating video — Scene 2/4", progress: 50, delay: 4000 },
    { step: "Generating video — Scene 3/4", progress: 65, delay: 4000 },
    { step: "Generating video — Scene 4/4", progress: 75, delay: 4000 },
    { step: "Generating SRT subtitles", progress: 80, delay: 2000 },
    { step: "Applying transitions & effects", progress: 85, delay: 2000 },
    { step: "Stitching scenes with FFmpeg", progress: 90, delay: 3000 },
    { step: "Encoding final output (H.264)", progress: 95, delay: 2000 },
    { step: "Uploading to CDN", progress: 98, delay: 1500 },
  ];

  for (const { step, progress, delay } of steps) {
    await new Promise((res) => setTimeout(res, delay));
    try {
      await sql`
        UPDATE batch_jobs 
        SET current_step = ${step}, progress = ${progress}, updated_at = NOW()
        WHERE id = ${jobId} AND status = 'queued'
      `;
    } catch (e) {
      break;
    }
  }

  try {
    await sql`
      UPDATE batch_jobs 
      SET status = 'completed', progress = 100, current_step = 'Export Complete!', 
          output_url = 'https://example.com/output.mp4', updated_at = NOW()
      WHERE id = ${jobId}
    `;
  } catch (e) {
    /* ignore */
  }
}
