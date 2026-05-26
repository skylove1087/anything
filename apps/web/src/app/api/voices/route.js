import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    // 1. Create table lazily if it does not exist
    await sql`
      CREATE TABLE IF NOT EXISTS voice_presets (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        language_code VARCHAR(10) NOT NULL,
        gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'neutral')),
        provider VARCHAR(50) NOT NULL,
        provider_voice_id VARCHAR(100) NOT NULL,
        preview_url TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    // 2. Check count and seed if empty
    const existing = await sql`SELECT COUNT(*)::int as count FROM voice_presets`;
    if (existing[0].count === 0) {
      await sql`
        INSERT INTO voice_presets (name, language_code, gender, provider, provider_voice_id, preview_url) VALUES
        ('Giọng Nam Miền Bắc', 'vi-VN', 'male', 'openai', 'alloy', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'),
        ('Giọng Nữ Miền Bắc', 'vi-VN', 'female', 'openai', 'nova', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'),
        ('Giọng Nữ Miền Nam', 'vi-VN', 'female', 'openai', 'shimmer', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'),
        ('Giọng Nam Miền Nam', 'vi-VN', 'male', 'openai', 'onyx', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'),
        ('Standard English Male', 'en-US', 'male', 'openai', 'echo', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'),
        ('Standard English Female', 'en-US', 'female', 'openai', 'fable', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3'),
        ('Standard Japanese Female', 'ja-JP', 'female', 'openai', 'nova', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'),
        ('Standard Japanese Male', 'ja-JP', 'male', 'openai', 'alloy', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'),
        ('Standard Korean Female', 'ko-KR', 'female', 'openai', 'shimmer', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'),
        ('Standard Korean Male', 'ko-KR', 'male', 'openai', 'onyx', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'),
        ('Standard French Female', 'fr-FR', 'female', 'openai', 'nova', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'),
        ('Standard French Male', 'fr-FR', 'male', 'openai', 'alloy', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3')
      `;
    }

    // 3. Query all voice presets
    const voiceList = await sql`SELECT * FROM voice_presets ORDER BY id ASC`;
    return Response.json({ voices: voiceList });
  } catch (err) {
    console.error("Failed to fetch voice presets:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
