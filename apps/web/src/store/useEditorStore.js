import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

const DEMO_SCENES = [
  {
    id: "scene-1",
    sceneNumber: 1,
    script:
      "Welcome to the future of AI-powered content creation. Where imagination meets technology.",
    videoPrompt:
      "Futuristic cityscape at golden hour, camera slowly panning right, cinematic depth of field, vibrant neon lights reflecting on wet streets",
    videoUrl: null,
    audioUrl: null,
    subtitles: [
      { text: "Welcome to the future", start: 0, end: 1.5 },
      { text: "of AI-powered content creation.", start: 1.5, end: 3.2 },
      { text: "Where imagination meets technology.", start: 3.2, end: 5.0 },
    ],
    duration: 5,
    status: "pending",
    cameraMovement: "pan_right",
    shotType: "wide",
    isGenerating: false,
    generationStep: null,
    characterId: null,
  },
  {
    id: "scene-2",
    sceneNumber: 2,
    script:
      "Our platform transforms your ideas into stunning visual narratives in seconds.",
    videoPrompt:
      "Close-up of holographic interface, hands interacting with floating UI elements, soft blue ambient lighting, tech-noir aesthetic",
    videoUrl: null,
    audioUrl: null,
    subtitles: [
      { text: "Our platform transforms your ideas", start: 0, end: 2.0 },
      { text: "into stunning visual narratives", start: 2.0, end: 3.8 },
      { text: "in seconds.", start: 3.8, end: 5.0 },
    ],
    duration: 5,
    status: "pending",
    cameraMovement: "zoom_in",
    shotType: "close_up",
    isGenerating: false,
    generationStep: null,
    characterId: null,
  },
  {
    id: "scene-3",
    sceneNumber: 3,
    script:
      "Join thousands of creators already using AI to supercharge their content pipeline.",
    videoPrompt:
      "Montage of diverse creators working on laptops and tablets, warm office environment, fast-paced editing, energetic atmosphere",
    videoUrl: null,
    audioUrl: null,
    subtitles: [
      { text: "Join thousands of creators", start: 0, end: 1.8 },
      { text: "already using AI to supercharge", start: 1.8, end: 3.5 },
      { text: "their content pipeline.", start: 3.5, end: 5.0 },
    ],
    duration: 5,
    status: "complete",
    cameraMovement: "dolly_in",
    shotType: "medium",
    isGenerating: false,
    generationStep: null,
    characterId: null,
  },
];

const DEMO_CHARACTERS = [
  {
    id: "char-1",
    name: "Alex Chen",
    gender: "neutral",
    ageRange: "young_adult",
    description:
      "Tech-savvy presenter with confident demeanor, short dark hair, modern professional attire",
    referenceImageUrl: null,
    promptModifiers:
      "asian features, short dark hair, wearing dark turtleneck, soft studio lighting, 4k, photorealistic",
    characterSheet: {
      hair: "short, dark, styled",
      outfit: "dark turtleneck, minimal jewelry",
      lighting: "soft key light, subtle rim light",
      skin: "warm undertones",
      expression: "confident, approachable",
    },
  },
  {
    id: "char-2",
    name: "Maya Rivers",
    gender: "female",
    ageRange: "adult",
    description:
      "Creative director with vibrant personality, curly auburn hair, artistic style",
    referenceImageUrl: null,
    promptModifiers:
      "curly auburn hair, vibrant artistic clothing, warm smile, dynamic poses, cinematic lighting",
    characterSheet: {
      hair: "curly, auburn, voluminous",
      outfit: "colorful artistic layers, statement accessories",
      lighting: "warm natural light",
      skin: "light with freckles",
      expression: "enthusiastic, creative",
    },
  },
];

const useEditorStore = create(
  subscribeWithSelector((set, get) => ({
    // Project
    projectId: null,
    projectName: "Untitled Project",
    genre: "short_form",
    aspectRatio: "9:16",

    // Scenes
    scenes: DEMO_SCENES,
    selectedSceneId: "scene-1",

    // Characters
    characters: DEMO_CHARACTERS,
    selectedCharacterId: null,

    // Playback
    currentPlaybackTime: 0,
    isPlaying: false,
    activeSceneIndex: 0,

    // Batch Queue
    batchQueue: [],
    batchJobs: [],

    // UI State
    activePanel: "scriptwriter",
    timelineZoom: 1,
    isDirty: false,
    showSubtitles: true,
    showWaveform: true,

    // Script Generation
    isGeneratingScript: false,
    scriptPrompt: "",

    // Voice Settings
    selectedVoice: "alloy",
    voiceSpeed: 1.0,
    voicePitch: 1.0,
    backgroundMusicUrl: null,
    backgroundMusicVolume: 0.3,

    // Render Settings
    outputFormat: "mp4",
    outputQuality: "1080p",
    exportFps: 30,
    addWatermark: false,
    burnSubtitles: true,
    transitionStyle: "fade",

    // --- Actions ---

    setProject: (project) =>
      set({
        projectId: project.id,
        projectName: project.name,
        genre: project.genre,
        aspectRatio: project.aspect_ratio || "9:16",
      }),

    setProjectName: (name) => set({ projectName: name }),
    setGenre: (genre) => set({ genre }),
    setAspectRatio: (ratio) => set({ aspectRatio: ratio }),

    // Scene Management
    setScenes: (scenes) => set({ scenes }),

    addScene: (scene) =>
      set((state) => ({
        scenes: [
          ...state.scenes,
          {
            id: `scene-${Date.now()}`,
            sceneNumber: state.scenes.length + 1,
            script: "",
            videoPrompt: "",
            videoUrl: null,
            audioUrl: null,
            subtitles: [],
            duration: 5,
            status: "pending",
            cameraMovement: "static",
            shotType: "medium",
            isGenerating: false,
            generationStep: null,
            characterId: null,
            ...scene,
          },
        ],
        isDirty: true,
      })),

    updateScene: (sceneId, updates) =>
      set((state) => ({
        scenes: state.scenes.map((s) =>
          s.id === sceneId ? { ...s, ...updates } : s,
        ),
        isDirty: true,
      })),

    deleteScene: (sceneId) =>
      set((state) => ({
        scenes: state.scenes
          .filter((s) => s.id !== sceneId)
          .map((s, i) => ({ ...s, sceneNumber: i + 1 })),
        selectedSceneId:
          state.selectedSceneId === sceneId ? null : state.selectedSceneId,
        isDirty: true,
      })),

    reorderScenes: (fromIndex, toIndex) =>
      set((state) => {
        const newScenes = [...state.scenes];
        const [moved] = newScenes.splice(fromIndex, 1);
        newScenes.splice(toIndex, 0, moved);
        return {
          scenes: newScenes.map((s, i) => ({ ...s, sceneNumber: i + 1 })),
          isDirty: true,
        };
      }),

    setSelectedScene: (sceneId) => set({ selectedSceneId: sceneId }),

    setSceneGenerating: (sceneId, isGenerating, step = null) =>
      set((state) => ({
        scenes: state.scenes.map((s) =>
          s.id === sceneId
            ? {
                ...s,
                isGenerating,
                generationStep: step,
                status: isGenerating ? "generating" : s.status,
              }
            : s,
        ),
      })),

    // Character Management
    setCharacters: (characters) => set({ characters }),

    addCharacter: (character) =>
      set((state) => ({
        characters: [
          ...state.characters,
          {
            id: `char-${Date.now()}`,
            name: "New Character",
            gender: "neutral",
            ageRange: "adult",
            description: "",
            referenceImageUrl: null,
            promptModifiers: "",
            characterSheet: {},
            ...character,
          },
        ],
      })),

    updateCharacter: (charId, updates) =>
      set((state) => ({
        characters: state.characters.map((c) =>
          c.id === charId ? { ...c, ...updates } : c,
        ),
      })),

    deleteCharacter: (charId) =>
      set((state) => ({
        characters: state.characters.filter((c) => c.id !== charId),
        selectedCharacterId:
          state.selectedCharacterId === charId
            ? null
            : state.selectedCharacterId,
      })),

    setSelectedCharacter: (charId) => set({ selectedCharacterId: charId }),

    // Playback
    setIsPlaying: (isPlaying) => set({ isPlaying }),
    setCurrentPlaybackTime: (time) => set({ currentPlaybackTime: time }),
    setActiveSceneIndex: (index) => set({ activeSceneIndex: index }),

    // Batch Queue
    addToBatchQueue: (jobId) =>
      set((state) => ({
        batchQueue: [...state.batchQueue, jobId],
      })),

    removeFromBatchQueue: (jobId) =>
      set((state) => ({
        batchQueue: state.batchQueue.filter((id) => id !== jobId),
      })),

    setBatchJobs: (jobs) => set({ batchJobs: jobs }),

    // Dirty flag
    setIsDirty: (val) => set({ isDirty: val }),

    // UI
    setActivePanel: (panel) => set({ activePanel: panel }),
    setTimelineZoom: (zoom) =>
      set({ timelineZoom: Math.max(0.5, Math.min(3, zoom)) }),
    toggleSubtitles: () =>
      set((state) => ({ showSubtitles: !state.showSubtitles })),
    toggleWaveform: () =>
      set((state) => ({ showWaveform: !state.showWaveform })),

    // Script
    setIsGeneratingScript: (val) => set({ isGeneratingScript: val }),
    setScriptPrompt: (prompt) => set({ scriptPrompt: prompt }),

    // Voice
    setSelectedVoice: (voice) => set({ selectedVoice: voice, isDirty: true }),
    setVoiceSpeed: (speed) => set({ voiceSpeed: speed, isDirty: true }),
    setBackgroundMusicVolume: (vol) => set({ backgroundMusicVolume: vol, isDirty: true }),
    setBackgroundMusicUrl: (url) => set({ backgroundMusicUrl: url, isDirty: true }),

    // Render
    setOutputFormat: (fmt) => set({ outputFormat: fmt }),
    setOutputQuality: (q) => set({ outputQuality: q }),
    setExportFps: (fps) => set({ exportFps: fps }),
    setTransitionStyle: (style) => set({ transitionStyle: style }),
    toggleBurnSubtitles: () =>
      set((state) => ({ burnSubtitles: !state.burnSubtitles })),

    // Computed
    getTotalDuration: () => {
      const { scenes } = get();
      return scenes.reduce((acc, s) => acc + s.duration, 0);
    },

    getSelectedScene: () => {
      const { scenes, selectedSceneId } = get();
      return scenes.find((s) => s.id === selectedSceneId) || null;
    },

    getActiveSceneAtTime: (time) => {
      const { scenes } = get();
      let elapsed = 0;
      for (const scene of scenes) {
        if (time >= elapsed && time < elapsed + scene.duration) {
          return scene;
        }
        elapsed += scene.duration;
      }
      return scenes[scenes.length - 1] || null;
    },
  })),
);

export default useEditorStore;
