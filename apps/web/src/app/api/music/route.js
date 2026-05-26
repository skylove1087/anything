import sql from "@/app/api/utils/sql";

export async function GET(request) {
  try {
    // 1. Create table lazily if it does not exist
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

    // 2. Check count and seed if empty
    const existing = await sql`SELECT COUNT(*)::int as count FROM background_music`;
    if (existing[0].count === 0) {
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

    // 3. Query all background music
    const musicList = await sql`SELECT * FROM background_music ORDER BY id ASC`;
    return Response.json({ music: musicList });
  } catch (err) {
    console.error("Failed to fetch background music:", err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
