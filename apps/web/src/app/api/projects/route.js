import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    const userId = session?.user?.id || null;

    const projects = await sql`
      SELECT p.*, 
        COUNT(DISTINCT s.id) as scene_count,
        COUNT(DISTINCT c.id) as character_count,
        COUNT(DISTINCT bj.id) as batch_count
      FROM projects p
      LEFT JOIN scenes s ON s.project_id = p.id
      LEFT JOIN characters c ON c.project_id = p.id
      LEFT JOIN batch_jobs bj ON bj.project_id = p.id
      WHERE (${userId}::text IS NULL OR p.user_id = ${userId} OR p.user_id IS NULL)
      GROUP BY p.id
      ORDER BY p.updated_at DESC
    `;
    return Response.json({ projects });
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Failed to fetch projects" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    const userId = session?.user?.id || null;
    const { name, genre, aspectRatio } = await request.json();
    const [project] = await sql`
      INSERT INTO projects (name, genre, aspect_ratio, user_id)
      VALUES (${name || "Untitled Project"}, ${genre || "short_form"}, ${aspectRatio || "9:16"}, ${userId})
      RETURNING *
    `;
    return Response.json({ project });
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Failed to create project" },
      { status: 500 },
    );
  }
}
