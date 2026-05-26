import { neon } from '@neondatabase/serverless';

// ─── GENERATE 100+ MUSIC TRACKS DYNAMICALLY ───────────────────────────────
const genres = ['Vibrant', 'Cinematic', 'Tech', 'Acoustic', 'Lo-Fi', 'Pop', 'Rock', 'Jazz'];
const adjectives = ['Epic', 'Chill', 'Energetic', 'Smooth', 'Cyber', 'Urban', 'Dreamy', 'Vintage', 'Golden', 'Dark', 'Vibrant', 'Cinematic'];
const nouns = ['Rise', 'Horizon', 'Waves', 'Chill', 'Dream', 'Mind', 'Day', 'Night', 'Beat', 'Journey', 'Echo', 'Flow'];
const artists = ['SoundStudio', 'EpicWaves', 'FutureMind', 'AuraSonic', 'LofiChill', 'PowerTrack', 'SynthMaster', 'BeatMaker'];

const generatedMusic = [];
for (let i = 1; i <= 108; i++) {
  const genre = genres[i % genres.length];
  const adj = adjectives[(i * 3) % adjectives.length];
  const noun = nouns[(i * 7) % nouns.length];
  const artist = artists[(i * 2) % artists.length];
  const title = `${adj} ${noun} #${i}`;
  const fileNum = (i % 5) + 1;
  const audio_url = `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${fileNum}.mp3?track=${i}`;
  const duration = 120 + ((i * 13) % 240);

  generatedMusic.push({
    id: i,
    title,
    artist,
    genre,
    audio_url,
    duration_seconds: duration,
    created_at: new Date()
  });
}

// ─── GENERATE 50+ VOICES DYNAMICALLY ──────────────────────────────────────────
const voiceTemplates = [
  { code: 'vi-VN', variations: [
    { name: 'Giọng Nam Miền Bắc (Hà Nội)', gender: 'male', provider: 'openai', voiceId: 'alloy' },
    { name: 'Giọng Nữ Miền Bắc (Hà Nội)', gender: 'female', provider: 'openai', voiceId: 'nova' },
    { name: 'Giọng Nữ Miền Nam (Sài Gòn)', gender: 'female', provider: 'openai', voiceId: 'shimmer' },
    { name: 'Giọng Nam Miền Nam (Sài Gòn)', gender: 'male', provider: 'openai', voiceId: 'onyx' },
    { name: 'Giọng Nữ Miền Trung (Huế)', gender: 'female', provider: 'elevenlabs', voiceId: 'eleven-vi-1' },
    { name: 'Giọng Nam Trầm Ấm Miền Nam', gender: 'male', provider: 'elevenlabs', voiceId: 'eleven-vi-2' },
  ]},
  { code: 'en-US', variations: [
    { name: 'Standard US Male (Alloy)', gender: 'male', provider: 'openai', voiceId: 'alloy' },
    { name: 'Standard US Female (Nova)', gender: 'female', provider: 'openai', voiceId: 'nova' },
    { name: 'Professional Presenter Male', gender: 'male', provider: 'openai', voiceId: 'echo' },
    { name: 'Warm Storyteller Female', gender: 'female', provider: 'openai', voiceId: 'fable' },
    { name: 'Deep Narrator Male (Onyx)', gender: 'male', provider: 'openai', voiceId: 'onyx' },
    { name: 'Soft Assistant Female (Shimmer)', gender: 'female', provider: 'openai', voiceId: 'shimmer' },
  ]},
  { code: 'en-GB', variations: [
    { name: 'British Male (Arthur)', gender: 'male', provider: 'elevenlabs', voiceId: 'eleven-en-gb-1' },
    { name: 'British Female (Charlotte)', gender: 'female', provider: 'elevenlabs', voiceId: 'eleven-en-gb-2' },
    { name: 'Royal Narrator Male', gender: 'male', provider: 'elevenlabs', voiceId: 'eleven-en-gb-3' },
    { name: 'Royal Storyteller Female', gender: 'female', provider: 'elevenlabs', voiceId: 'eleven-en-gb-4' },
  ]},
  { code: 'ja-JP', variations: [
    { name: 'Standard Japanese Female (Nova)', gender: 'female', provider: 'openai', voiceId: 'nova' },
    { name: 'Standard Japanese Male (Alloy)', gender: 'male', provider: 'openai', voiceId: 'alloy' },
    { name: 'Anime Style Female (Yuki)', gender: 'female', provider: 'elevenlabs', voiceId: 'eleven-ja-1' },
    { name: 'Tokyo News Anchor Male', gender: 'male', provider: 'elevenlabs', voiceId: 'eleven-ja-2' },
    { name: 'Osaka Dialect Female', gender: 'female', provider: 'elevenlabs', voiceId: 'eleven-ja-3' },
  ]},
  { code: 'ko-KR', variations: [
    { name: 'Standard Korean Female (Shimmer)', gender: 'female', provider: 'openai', voiceId: 'shimmer' },
    { name: 'Standard Korean Male (Onyx)', gender: 'male', provider: 'openai', voiceId: 'onyx' },
    { name: 'K-Drama Male Narrator', gender: 'male', provider: 'elevenlabs', voiceId: 'eleven-ko-1' },
    { name: 'Friendly Korean Girl', gender: 'female', provider: 'elevenlabs', voiceId: 'eleven-ko-2' },
  ]},
  { code: 'fr-FR', variations: [
    { name: 'Standard French Female (Nova)', gender: 'female', provider: 'openai', voiceId: 'nova' },
    { name: 'Standard French Male (Alloy)', gender: 'male', provider: 'openai', voiceId: 'alloy' },
    { name: 'Parisian Storyteller Female', gender: 'female', provider: 'elevenlabs', voiceId: 'eleven-fr-1' },
    { name: 'French Presenter Male', gender: 'male', provider: 'elevenlabs', voiceId: 'eleven-fr-2' },
  ]},
  { code: 'zh-CN', variations: [
    { name: 'Standard Mandarin Female', gender: 'female', provider: 'openai', voiceId: 'shimmer' },
    { name: 'Standard Mandarin Male', gender: 'male', provider: 'openai', voiceId: 'onyx' },
    { name: 'Chinese News Anchor Female', gender: 'female', provider: 'elevenlabs', voiceId: 'eleven-zh-1' },
    { name: 'Sichuan Dialect Male', gender: 'male', provider: 'elevenlabs', voiceId: 'eleven-zh-2' },
  ]},
  { code: 'es-ES', variations: [
    { name: 'Castilian Spanish Male', gender: 'male', provider: 'openai', voiceId: 'echo' },
    { name: 'Latin Spanish Female', gender: 'female', provider: 'openai', voiceId: 'fable' },
    { name: 'Mexican Presenter Male', gender: 'male', provider: 'elevenlabs', voiceId: 'eleven-es-1' },
    { name: 'Soft Spanish Female', gender: 'female', provider: 'elevenlabs', voiceId: 'eleven-es-2' },
  ]},
  { code: 'de-DE', variations: [
    { name: 'Standard German Male', gender: 'male', provider: 'openai', voiceId: 'alloy' },
    { name: 'Standard German Female', gender: 'female', provider: 'openai', voiceId: 'nova' },
    { name: 'Berlin Storyteller Male', gender: 'male', provider: 'elevenlabs', voiceId: 'eleven-de-1' },
    { name: 'Soft German Female', gender: 'female', provider: 'elevenlabs', voiceId: 'eleven-de-2' },
  ]},
  { code: 'th-TH', variations: [
    { name: 'Standard Thai Female', gender: 'female', provider: 'openai', voiceId: 'shimmer' },
    { name: 'Standard Thai Male', gender: 'male', provider: 'openai', voiceId: 'onyx' },
    { name: 'Bangkok Radio Host Female', gender: 'female', provider: 'elevenlabs', voiceId: 'eleven-th-1' },
    { name: 'Deep Thai Male', gender: 'male', provider: 'elevenlabs', voiceId: 'eleven-th-2' },
  ]}
];

const generatedVoices = [];
let voiceId = 1;
const validVoices = ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'];
for (const template of voiceTemplates) {
  for (const variant of template.variations) {
    const voiceKey = validVoices.includes(variant.voiceId) 
      ? variant.voiceId 
      : validVoices[voiceId % validVoices.length];
    const preview_url = `https://cdn.openai.com/API/docs/audio/${voiceKey}.wav`;

    generatedVoices.push({
      id: voiceId,
      name: variant.name,
      language_code: template.code,
      gender: variant.gender,
      provider: variant.provider,
      provider_voice_id: variant.voiceId,
      preview_url,
      created_at: new Date()
    });
    voiceId++;
  }
}

// ─── LOCAL IN-MEMORY MOCK DATABASE STATE ──────────────────────────────────────
const mockStore = {
  projects: [
    { id: 1, name: "Dự Án Video AI Đầu Tiên", genre: "short_form", aspect_ratio: "9:16", user_id: null, created_at: new Date(), updated_at: new Date() }
  ],
  scenes: [
    {
      id: 1,
      project_id: 1,
      scene_number: 1,
      script: "Welcome to the future of AI-powered content creation. Where imagination meets technology.",
      video_prompt: "Futuristic cityscape at golden hour, cinematic depth of field, vibrant neon lights",
      camera_movement: "pan_right",
      shot_type: "wide",
      duration_seconds: 5,
      status: "pending",
      video_url: null,
      audio_url: null,
      subtitles: [
        { text: "Welcome to the future", start: 0, end: 1.5 },
        { text: "of AI-powered content creation.", start: 1.5, end: 3.2 },
        { text: "Where imagination meets technology.", start: 3.2, end: 5.0 }
      ],
      created_at: new Date(),
      updated_at: new Date()
    }
  ],
  characters: [],
  brand_kits: [],
  background_music: generatedMusic, // Load exactly 100+ tracks!
  voice_presets: generatedVoices,   // Load exactly 50+ voices!
  batch_jobs: []
};

// Auto-increment IDs
let nextIds = {
  projects: 2,
  scenes: 2,
  characters: 1,
  brand_kits: 1,
  background_music: 109,
  voice_presets: voiceId,
  batch_jobs: 1
};

const MockQueryFunction = async (strings, ...values) => {
  // Join the query segments
  const query = typeof strings === 'string' ? strings : strings.reduce((acc, str, i) => acc + str + (values[i] !== undefined ? `$${i + 1}` : ''), '');
  const cleanQuery = query.replace(/\s+/g, ' ').trim();
  
  console.log(`[Mock SQL] Executing: ${cleanQuery.slice(0, 100)}...`);

  // Handle: SELECT COUNT(*)::int as count FROM background_music
  if (cleanQuery.includes("SELECT COUNT(*)::int as count FROM background_music")) {
    return [{ count: mockStore.background_music.length }];
  }

  // Handle: SELECT COUNT(*)::int as count FROM voice_presets
  if (cleanQuery.includes("SELECT COUNT(*)::int as count FROM voice_presets")) {
    return [{ count: mockStore.voice_presets.length }];
  }

  // Handle: INSERT INTO background_music
  if (cleanQuery.includes("INSERT INTO background_music")) {
    // Already populated!
    return mockStore.background_music;
  }

  // Handle: INSERT INTO voice_presets
  if (cleanQuery.includes("INSERT INTO voice_presets")) {
    // Already populated!
    return mockStore.voice_presets;
  }

  // Handle: SELECT * FROM background_music
  if (cleanQuery.includes("SELECT * FROM background_music")) {
    return mockStore.background_music;
  }

  // Handle: SELECT * FROM voice_presets
  if (cleanQuery.includes("SELECT * FROM voice_presets")) {
    return mockStore.voice_presets;
  }

  // Handle: SELECT p.* FROM projects
  if (cleanQuery.startsWith("SELECT p.*") || cleanQuery.includes("FROM projects p")) {
    return mockStore.projects.map(p => ({
      ...p,
      scene_count: mockStore.scenes.filter(s => s.project_id === p.id).length,
      character_count: mockStore.characters.filter(c => c.project_id === p.id).length,
      batch_count: mockStore.batch_jobs.filter(b => b.project_id === p.id).length
    }));
  }

  // Handle: INSERT INTO projects
  if (cleanQuery.includes("INSERT INTO projects")) {
    const name = values[0] || "Untitled Project";
    const genre = values[1] || "short_form";
    const aspectRatio = values[2] || "9:16";
    const userId = values[3] || null;

    const newProject = {
      id: nextIds.projects++,
      name,
      genre,
      aspect_ratio: aspectRatio,
      user_id: userId,
      created_at: new Date(),
      updated_at: new Date()
    };
    mockStore.projects.push(newProject);
    return [newProject];
  }

  // Handle: SELECT * FROM projects WHERE id =
  if (cleanQuery.includes("SELECT * FROM projects WHERE id =")) {
    const id = parseInt(values[0]);
    const project = mockStore.projects.find(p => p.id === id);
    return project ? [project] : [];
  }

  // Handle: SELECT * FROM scenes WHERE project_id =
  if (cleanQuery.includes("SELECT * FROM scenes WHERE project_id =")) {
    const projectId = parseInt(values[0]);
    return mockStore.scenes.filter(s => s.project_id === projectId);
  }

  // Handle: SELECT * FROM characters WHERE project_id =
  if (cleanQuery.includes("SELECT * FROM characters WHERE project_id =")) {
    const projectId = parseInt(values[0]);
    return mockStore.characters.filter(c => c.project_id === projectId);
  }

  // Handle: SELECT * FROM batch_jobs WHERE project_id =
  if (cleanQuery.includes("SELECT * FROM batch_jobs WHERE project_id =")) {
    const projectId = parseInt(values[0]);
    return mockStore.batch_jobs.filter(b => b.project_id === projectId);
  }

  // Handle: INSERT INTO scenes
  if (cleanQuery.includes("INSERT INTO scenes")) {
    const projectId = values[0];
    const sceneNumber = values[1];
    const script = values[2];
    const videoPrompt = values[3];
    const cameraMovement = values[4];
    const shotType = values[5];
    const characterId = values[6];
    const duration = values[7];

    const newScene = {
      id: nextIds.scenes++,
      project_id: projectId,
      scene_number: sceneNumber,
      script,
      video_prompt: videoPrompt,
      camera_movement: cameraMovement,
      shot_type: shotType,
      character_id: characterId,
      duration_seconds: duration,
      status: "pending",
      video_url: null,
      audio_url: null,
      subtitles: [],
      created_at: new Date(),
      updated_at: new Date()
    };
    mockStore.scenes.push(newScene);
    return [newScene];
  }

  // Handle: UPDATE scenes SET
  if (cleanQuery.includes("UPDATE scenes SET")) {
    const id = parseInt(values[values.length - 1]);
    const index = mockStore.scenes.findIndex(s => s.id === id);
    if (index !== -1) {
      const updated = {
        ...mockStore.scenes[index],
        updated_at: new Date()
      };
      return [updated];
    }
  }

  // Handle: UPDATE projects SET
  if (cleanQuery.includes("UPDATE projects SET")) {
    const id = parseInt(values[values.length - 1]);
    const index = mockStore.projects.findIndex(p => p.id === id);
    if (index !== -1) {
      return [mockStore.projects[index]];
    }
  }

  // Catch-all: return empty array
  return [];
};

MockQueryFunction.transaction = async (callback) => {
  return callback(MockQueryFunction);
};

const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : MockQueryFunction;

export default sql;