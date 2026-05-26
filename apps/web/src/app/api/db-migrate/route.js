import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    // 1. Create background_music table
    await sql`
      CREATE TABLE IF NOT EXISTS background_music (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        artist VARCHAR(255) NOT NULL,
        genre VARCHAR(100),
        audio_url TEXT NOT NULL,
        duration_seconds INT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;

    // 2. Create voice_presets table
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

    // 3. Check and Seed background_music
    const existingMusic = await sql`SELECT COUNT(*)::int as count FROM background_music`;
    if (existingMusic[0].count === 0) {
      await sql`
        INSERT INTO background_music (title, artist, genre, audio_url, duration_seconds) VALUES
        ('Vibrant Day', 'SoundStudio', 'Vibrant', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 372),
        ('Cinematic Rise', 'EpicWaves', 'Cinematic', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', 423),
        ('Tech Horizon', 'FutureMind', 'Tech', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', 302),
        ('Acoustic Chill', 'AuraSonic', 'Acoustic', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', 302),
        ('Lo-Fi Night', 'LofiChill', 'Vibrant', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', 362),
        ('Motivation Peak', 'PowerTrack', 'Cinematic', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', 340)
      `;
    }

    // 4. Check and Seed voice_presets
    const existingVoices = await sql`SELECT COUNT(*)::int as count FROM voice_presets`;
    if (existingVoices[0].count === 0) {
      await sql`
        INSERT INTO voice_presets (name, language_code, gender, provider, provider_voice_id, preview_url) VALUES
        ('Giọng Nam Miền Bắc', 'vi-VN', 'male', 'openai', 'alloy', 'https://cdn.openai.com/API/docs/audio/alloy.wav'),
        ('Giọng Nữ Miền Bắc', 'vi-VN', 'female', 'openai', 'nova', 'https://cdn.openai.com/API/docs/audio/nova.wav'),
        ('Giọng Nữ Miền Nam', 'vi-VN', 'female', 'openai', 'shimmer', 'https://cdn.openai.com/API/docs/audio/shimmer.wav'),
        ('Giọng Nam Miền Nam', 'vi-VN', 'male', 'openai', 'onyx', 'https://cdn.openai.com/API/docs/audio/onyx.wav'),
        ('Standard English Male', 'en-US', 'male', 'openai', 'echo', 'https://cdn.openai.com/API/docs/audio/echo.wav'),
        ('Standard English Female', 'en-US', 'female', 'openai', 'fable', 'https://cdn.openai.com/API/docs/audio/fable.wav'),
        ('Standard Japanese Female', 'ja-JP', 'female', 'openai', 'nova', 'https://cdn.openai.com/API/docs/audio/nova.wav'),
        ('Standard Japanese Male', 'ja-JP', 'male', 'openai', 'alloy', 'https://cdn.openai.com/API/docs/audio/alloy.wav'),
        ('Standard Korean Female', 'ko-KR', 'female', 'openai', 'shimmer', 'https://cdn.openai.com/API/docs/audio/shimmer.wav'),
        ('Standard Korean Male', 'ko-KR', 'male', 'openai', 'onyx', 'https://cdn.openai.com/API/docs/audio/onyx.wav'),
        ('Standard French Female', 'fr-FR', 'female', 'openai', 'nova', 'https://cdn.openai.com/API/docs/audio/nova.wav'),
        ('Standard French Male', 'fr-FR', 'male', 'openai', 'alloy', 'https://cdn.openai.com/API/docs/audio/alloy.wav')
      `;
    }

    return Response.json({ success: true, message: 'Database schema and seeds initialized successfully' });
  } catch (err) {
    console.error(err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
