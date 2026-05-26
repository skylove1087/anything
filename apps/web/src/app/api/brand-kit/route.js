import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    const rows =
      await sql`SELECT * FROM brand_kits WHERE user_id = ${session.user.id} LIMIT 1`;
    return Response.json({ brand_kit: rows[0] || null });
  } catch (err) {
    console.error("GET /api/brand-kit error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await request.json();
    const {
      brand_name,
      logo_url,
      primary_color,
      secondary_color,
      accent_color,
      font_heading,
      font_body,
      tagline,
      watermark_text,
      watermark_enabled,
    } = body;

    // Upsert brand kit
    const existing =
      await sql`SELECT id FROM brand_kits WHERE user_id = ${session.user.id} LIMIT 1`;
    let result;
    if (existing.length > 0) {
      result = await sql`
        UPDATE brand_kits SET
          brand_name = COALESCE(${brand_name || null}, brand_name),
          logo_url = COALESCE(${logo_url || null}, logo_url),
          primary_color = COALESCE(${primary_color || null}, primary_color),
          secondary_color = COALESCE(${secondary_color || null}, secondary_color),
          accent_color = COALESCE(${accent_color || null}, accent_color),
          font_heading = COALESCE(${font_heading || null}, font_heading),
          font_body = COALESCE(${font_body || null}, font_body),
          tagline = COALESCE(${tagline || null}, tagline),
          watermark_text = COALESCE(${watermark_text || null}, watermark_text),
          watermark_enabled = COALESCE(${watermark_enabled !== undefined ? watermark_enabled : null}, watermark_enabled),
          updated_at = now()
        WHERE user_id = ${session.user.id}
        RETURNING *
      `;
    } else {
      result = await sql`
        INSERT INTO brand_kits (user_id, brand_name, logo_url, primary_color, secondary_color, accent_color, font_heading, font_body, tagline, watermark_text, watermark_enabled)
        VALUES (
          ${session.user.id}, ${brand_name || null}, ${logo_url || null},
          ${primary_color || "#6366f1"}, ${secondary_color || "#8b5cf6"}, ${accent_color || "#ec4899"},
          ${font_heading || "Inter"}, ${font_body || "Inter"}, ${tagline || null},
          ${watermark_text || null}, ${watermark_enabled || false}
        )
        RETURNING *
      `;
    }
    return Response.json({ brand_kit: result[0] });
  } catch (err) {
    console.error("POST /api/brand-kit error", err);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
