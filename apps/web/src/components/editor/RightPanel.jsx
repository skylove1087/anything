"use client";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import useEditorStore from "@/store/useEditorStore";
import {
  Mic,
  Sliders,
  Download,
  Zap,
  ChevronDown,
  Volume2,
  Music,
  Settings,
  CheckCircle2,
  Loader,
  Film,
  Globe,
  Subtitles,
  Sparkles,
  Users,
  Star,
  ToggleLeft,
  ToggleRight,
  Play,
  Cpu,
  Copy,
  Check,
} from "lucide-react";
import AIProviderStatus from "@/components/AIProviderStatus";

const VOICES = [
  { id: "alloy", name: "Alloy", desc: "Trung lập, rõ ràng", gender: "⚪" },
  { id: "echo", name: "Echo", desc: "Sắc nét, chuyên nghiệp", gender: "🔵" },
  { id: "fable", name: "Fable", desc: "Ấm áp, kể chuyện", gender: "🟣" },
  { id: "onyx", name: "Onyx", desc: "Trầm, uy quyền", gender: "⚫" },
  { id: "nova", name: "Nova", desc: "Sáng, năng động", gender: "🟡" },
  { id: "shimmer", name: "Shimmer", desc: "Nhẹ nhàng, êm ái", gender: "🟢" },
];

const TRANSITIONS = [
  { id: "fade", label: "Mờ Dần", preview: "◐" },
  { id: "dissolve", label: "Hoà Tan", preview: "⁙" },
  { id: "wipe", label: "Quét", preview: "▶" },
  { id: "slide", label: "Trượt", preview: "→" },
  { id: "zoom", label: "Thu Phóng", preview: "⊕" },
  { id: "none", label: "Cắt", preview: "|" },
];

function Section({
  title,
  icon: Icon,
  color = "#8B5CF6",
  children,
  defaultOpen = true,
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 14px",
          background: "none",
          border: "none",
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        <div
          style={{
            width: 24,
            height: 24,
            borderRadius: 6,
            background: `${color}15`,
            border: `1px solid ${color}25`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon size={12} color={color} />
        </div>
        <span
          style={{
            flex: 1,
            fontSize: 11,
            fontWeight: 600,
            color: "#F1F1F3",
            letterSpacing: "0.03em",
          }}
        >
          {title}
        </span>
        <ChevronDown
          size={12}
          color="#8B8B9E"
          style={{
            transform: open ? "rotate(0)" : "rotate(-90deg)",
            transition: "transform 0.2s",
          }}
        />
      </button>
      {open && <div style={{ padding: "0 14px 12px" }}>{children}</div>}
    </div>
  );
}

function Knob({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
  format = (v) => v,
}) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 4,
        }}
      >
        <label style={{ fontSize: 10, color: "#8B8B9E", fontWeight: 500 }}>
          {label}
        </label>
        <span style={{ fontSize: 10, color: "#8B5CF6", fontWeight: 600 }}>
          {format(value)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ width: "100%" }}
      />
    </div>
  );
}

function Toggle({ label, value, onChange }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 8,
      }}
    >
      <span style={{ fontSize: 11, color: "#F1F1F3" }}>{label}</span>
      <button
        onClick={() => onChange(!value)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "none",
          border: "none",
          cursor: "pointer",
        }}
      >
        {value ? (
          <ToggleRight size={22} color="#8B5CF6" />
        ) : (
          <ToggleLeft size={22} color="#4B4B5E" />
        )}
      </button>
    </div>
  );
}

export default function RightPanel({ projectId }) {
  const {
    selectedVoice,
    setSelectedVoice,
    voiceSpeed,
    setVoiceSpeed,
    backgroundMusicVolume,
    setBackgroundMusicVolume,
    outputQuality,
    setOutputQuality,
    outputFormat,
    setOutputFormat,
    exportFps,
    setExportFps,
    burnSubtitles,
    toggleBurnSubtitles,
    addWatermark,
    transitionStyle,
    setTransitionStyle,
    aspectRatio,
    setAspectRatio,
    scenes,
    characters,
    selectedCharacterId,
    selectedSceneId,
    updateScene,
  } = useEditorStore();

  const [batchLaunching, setBatchLaunching] = useState(false);
  const [batchDone, setBatchDone] = useState(false);
  const [generatingAll, setGeneratingAll] = useState(false);
  const [allProgress, setAllProgress] = useState(0);

  // Phase 2: AI Metadata & Subtitles Translation States
  const [translationLang, setTranslationLang] = useState("English");
  const [translatingSubtitles, setTranslatingSubtitles] = useState(false);
  const [translationSuccess, setTranslationSuccess] = useState(false);

  const [generatingMetadata, setGeneratingMetadata] = useState(false);
  const [metadata, setMetadata] = useState(null);
  const [copiedField, setCopiedField] = useState(null);

  const handleTranslateSubtitles = async () => {
    if (!selectedSceneId) return;
    setTranslatingSubtitles(true);
    setTranslationSuccess(false);

    try {
      const selectedScene = scenes.find((s) => s.id === selectedSceneId);
      if (!selectedScene) throw new Error("Cảnh quay không tồn tại");

      const res = await fetch("/api/scenes/translate-subtitles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sceneId: typeof selectedScene.id === "number" ? selectedScene.id : null,
          subtitles: selectedScene.subtitles,
          targetLanguage: translationLang,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Lỗi dịch phụ đề");
      }

      const data = await res.json();
      updateScene(selectedSceneId, { subtitles: data.subtitles });
      setTranslationSuccess(true);
      setTimeout(() => setTranslationSuccess(false), 3000);
    } catch (err) {
      alert(err.message);
    } finally {
      setTranslatingSubtitles(false);
    }
  };

  const handleGenerateMetadata = async () => {
    setGeneratingMetadata(true);
    try {
      const res = await fetch("/api/ai/metadata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          scripts: scenes.map((s) => s.script).filter(Boolean),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Lỗi tạo metadata");
      }

      const data = await res.json();
      setMetadata(data.metadata);
    } catch (err) {
      alert(err.message);
    } finally {
      setGeneratingMetadata(false);
    }
  };

  const handleCopy = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleBatchGenerate = async () => {
    setGeneratingAll(true);
    setAllProgress(0);
    const total = scenes.length;

    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      setAllProgress(Math.round((i / total) * 100));
      try {
        const character = characters.find(
          (c) => c.id === (scene.characterId || selectedCharacterId),
        );
        await fetch("/api/scenes/generate-audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sceneId: null,
            script: scene.script,
            voice: selectedVoice,
          }),
        });
        await new Promise((r) => setTimeout(r, 500));
      } catch (e) {
        console.error(e);
      }
    }
    setAllProgress(100);
    setTimeout(() => {
      setGeneratingAll(false);
      setAllProgress(0);
    }, 2000);
  };

  const handleBatchExport = async () => {
    setBatchLaunching(true);
    try {
      const res = await fetch("/api/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          name: `Batch Export — ${new Date().toLocaleString()}`,
          renderSettings: {
            voice: selectedVoice,
            quality: outputQuality,
            burnSubtitles,
            transitionStyle,
            fps: exportFps,
            format: outputFormat,
          },
        }),
      });
      if (res.ok) {
        setBatchDone(true);
        setTimeout(() => setBatchDone(false), 3000);
      }
    } finally {
      setBatchLaunching(false);
    }
  };

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#0E0E15",
        overflowY: "auto",
      }}
    >
      {/* Character Selector */}
      <Section title="Nhân Vật Chính" icon={Users} color="#EC4899" defaultOpen={false}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {characters.length === 0 ? (
            <div
              style={{
                fontSize: 11,
                color: "#4B4B5E",
                textAlign: "center",
                padding: "12px 0",
              }}
            >
              Chưa có nhân vật
            </div>
          ) : (
            characters.map((char) => {
              const isActive = selectedCharacterId === char.id;
              return (
                <div
                  key={char.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 10px",
                    borderRadius: 8,
                    cursor: "pointer",
                    background: isActive
                      ? "rgba(236,72,153,0.1)"
                      : "rgba(255,255,255,0.03)",
                    border: `1px solid ${isActive ? "rgba(236,72,153,0.3)" : "rgba(255,255,255,0.05)"}`,
                    transition: "all 0.15s",
                  }}
                  onClick={() =>
                    useEditorStore
                      .getState()
                      .setSelectedCharacter(isActive ? null : char.id)
                  }
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 7,
                      flexShrink: 0,
                      background: char.referenceImageUrl
                        ? `url(${char.referenceImageUrl}) center/cover`
                        : "rgba(236,72,153,0.15)",
                      border: "1px solid rgba(236,72,153,0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {!char.referenceImageUrl && (
                      <span style={{ fontSize: 12 }}>👤</span>
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: isActive ? "#EC4899" : "#F1F1F3",
                      }}
                    >
                      {char.name}
                    </div>
                    <div style={{ fontSize: 10, color: "#8B8B9E" }}>
                      {char.gender} · {char.ageRange?.replace(/_/g, " ")}
                    </div>
                  </div>
                  {isActive && (
                    <Star size={12} color="#EC4899" fill="#EC4899" />
                  )}
                </div>
              );
            })
          )}
        </div>
      </Section>

      {/* Voice Settings */}
      <Section title="Cài Đặt Giọng Nói AI" icon={Mic} color="#10B981" defaultOpen={false}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 6,
            marginBottom: 10,
          }}
        >
          {VOICES.map((v) => (
            <button
              key={v.id}
              onClick={() => setSelectedVoice(v.id)}
              style={{
                padding: "7px 8px",
                borderRadius: 8,
                cursor: "pointer",
                textAlign: "left",
                background:
                  selectedVoice === v.id
                    ? "rgba(16,185,129,0.12)"
                    : "rgba(255,255,255,0.03)",
                border: `1px solid ${selectedVoice === v.id ? "rgba(16,185,129,0.35)" : "rgba(255,255,255,0.05)"}`,
                transition: "all 0.15s",
              }}
            >
              <div style={{ fontSize: 14, marginBottom: 2 }}>{v.gender}</div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: selectedVoice === v.id ? "#10B981" : "#F1F1F3",
                }}
              >
                {v.name}
              </div>
              <div style={{ fontSize: 9, color: "#8B8B9E" }}>{v.desc}</div>
            </button>
          ))}
        </div>
        <Knob
          label="Tốc Độ Nói"
          value={voiceSpeed}
          min={0.5}
          max={2}
          step={0.05}
          onChange={setVoiceSpeed}
          format={(v) => `${v}x`}
        />
        <Knob
          label="Âm Nhạc Nền"
          value={backgroundMusicVolume}
          min={0}
          max={1}
          step={0.01}
          onChange={setBackgroundMusicVolume}
          format={(v) => `${Math.round(v * 100)}%`}
        />
      </Section>

      {/* Export Settings */}
      <Section title="Cấu Hinh Xuất & Render" icon={Download} color="#06B6D4" defaultOpen={false}>
        <div style={{ marginBottom: 10 }}>
          <label
            style={{
              fontSize: 10,
              color: "#8B8B9E",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              display: "block",
              marginBottom: 6,
            }}
          >
            Chất Lượng
          </label>
          <div style={{ display: "flex", gap: 4 }}>
            {["480p", "720p", "1080p", "4K"].map((q) => (
              <button
                key={q}
                onClick={() => setOutputQuality(q)}
                style={{
                  flex: 1,
                  padding: "6px 4px",
                  borderRadius: 6,
                  cursor: "pointer",
                  background:
                    outputQuality === q
                      ? "rgba(6,182,212,0.15)"
                      : "rgba(255,255,255,0.04)",
                  border: `1px solid ${outputQuality === q ? "rgba(6,182,212,0.4)" : "rgba(255,255,255,0.06)"}`,
                  color: outputQuality === q ? "#06B6D4" : "#8B8B9E",
                  fontSize: 10,
                  fontWeight: 600,
                  transition: "all 0.15s",
                }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 8,
            marginBottom: 10,
          }}
        >
          <div>
            <label
              style={{
                fontSize: 10,
                color: "#8B8B9E",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                display: "block",
                marginBottom: 5,
              }}
            >
              Định Dạng
            </label>
            <select
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value)}
              style={{
                width: "100%",
                padding: "6px 8px",
                borderRadius: 6,
                fontSize: 11,
                background: "#0B0B0F",
                border: "1px solid rgba(255,255,255,0.07)",
                color: "#F1F1F3",
                outline: "none",
              }}
            >
              {["mp4", "mov", "webm", "gif"].map((f) => (
                <option key={f} value={f}>
                  {f.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              style={{
                fontSize: 10,
                color: "#8B8B9E",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                display: "block",
                marginBottom: 5,
              }}
            >
              FPS
            </label>
            <select
              value={exportFps}
              onChange={(e) => setExportFps(parseInt(e.target.value))}
              style={{
                width: "100%",
                padding: "6px 8px",
                borderRadius: 6,
                fontSize: 11,
                background: "#0B0B0F",
                border: "1px solid rgba(255,255,255,0.07)",
                color: "#F1F1F3",
                outline: "none",
              }}
            >
              {[24, 30, 60].map((f) => (
                <option key={f} value={f}>
                  {f} fps
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 10 }}>
          <label
            style={{
              fontSize: 10,
              color: "#8B8B9E",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              display: "block",
              marginBottom: 6,
            }}
          >
            Chuyển Cảnh
          </label>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 4,
            }}
          >
            {TRANSITIONS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTransitionStyle(t.id)}
                style={{
                  padding: "6px 4px",
                  borderRadius: 6,
                  cursor: "pointer",
                  background:
                    transitionStyle === t.id
                      ? "rgba(139,92,246,0.15)"
                      : "rgba(255,255,255,0.04)",
                  border: `1px solid ${transitionStyle === t.id ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.06)"}`,
                  color: transitionStyle === t.id ? "#8B5CF6" : "#8B8B9E",
                  fontSize: 16,
                  fontWeight: 600,
                  transition: "all 0.15s",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <span>{t.preview}</span>
                <span style={{ fontSize: 9, fontWeight: 500 }}>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Toggle
            label="Đốt Phụ Đề"
            value={burnSubtitles}
            onChange={toggleBurnSubtitles}
          />
          <Toggle
            label="Thêm Watermark"
            value={addWatermark}
            onChange={() =>
              useEditorStore.setState({ addWatermark: !addWatermark })
            }
          />
        </div>
      </Section>

      {/* AI Marketing & Translation */}
      <Section title="AI Marketing & Dịch Thuật" icon={Sparkles} color="#8B5CF6">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {/* AI Subtitles Translation */}
          <div
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.04)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 8,
              }}
            >
              <Globe size={14} color="#8B5CF6" />
              <span style={{ fontSize: 11, fontWeight: 600, color: "#F1F1F3" }}>
                Dịch Phụ Đề Cảnh Quay
              </span>
            </div>

            <p
              style={{
                fontSize: 10,
                color: "#8B8B9E",
                marginBottom: 8,
                lineHeight: 1.4,
              }}
            >
              Dịch phụ đề của cảnh quay đang chọn sang ngôn ngữ khác mà vẫn giữ
              nguyên thời gian khớp giọng nói.
            </p>

            <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
              <select
                value={translationLang}
                onChange={(e) => setTranslationLang(e.target.value)}
                style={{
                  flex: 1,
                  padding: "6px 8px",
                  borderRadius: 6,
                  fontSize: 11,
                  background: "#0B0B0F",
                  border: "1px solid rgba(255,255,255,0.07)",
                  color: "#F1F1F3",
                  outline: "none",
                }}
              >
                <option value="English">Tiếng Anh (English)</option>
                <option value="Vietnamese">Tiếng Việt (Vietnamese)</option>
                <option value="Japanese">Tiếng Nhật (Japanese)</option>
                <option value="Korean">Tiếng Hàn (Korean)</option>
                <option value="French">Tiếng Pháp (French)</option>
                <option value="Chinese">Tiếng Trung (Chinese)</option>
                <option value="Spanish">Tiếng Tây Ban Nha (Spanish)</option>
                <option value="German">Tiếng Đức (German)</option>
                <option value="Thai">Tiếng Thái (Thai)</option>
              </select>

              <button
                onClick={handleTranslateSubtitles}
                disabled={translatingSubtitles || !selectedSceneId}
                style={{
                  padding: "6px 12px",
                  borderRadius: 6,
                  background: "rgba(139,92,246,0.15)",
                  border: "1px solid rgba(139,92,246,0.3)",
                  color: "#8B5CF6",
                  fontSize: 11,
                  fontWeight: 600,
                  cursor:
                    translatingSubtitles || !selectedSceneId
                      ? "not-allowed"
                      : "pointer",
                  transition: "all 0.15s",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                {translatingSubtitles ? (
                  <Loader
                    size={12}
                    style={{ animation: "spin-slow 1s linear infinite" }}
                  />
                ) : (
                  "Dịch AI"
                )}
              </button>
            </div>

            {!selectedSceneId && (
              <div
                style={{ fontSize: 9, color: "#EF4444", textAlign: "center" }}
              >
                Vui lòng chọn một cảnh quay để dịch phụ đề.
              </div>
            )}

            {translationSuccess && (
              <div
                style={{ fontSize: 9, color: "#10B981", textAlign: "center" }}
              >
                ✓ Đã dịch thành công phụ đề cảnh này!
              </div>
            )}
          </div>

          {/* AI Marketing Metadata */}
          <div
            style={{
              padding: "10px 12px",
              borderRadius: 8,
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.04)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 8,
              }}
            >
              <Sparkles size={14} color="#EC4899" />
              <span style={{ fontSize: 11, fontWeight: 600, color: "#F1F1F3" }}>
                AI Metadata Creator (SEO/Shorts)
              </span>
            </div>

            <p
              style={{
                fontSize: 10,
                color: "#8B8B9E",
                marginBottom: 10,
                lineHeight: 1.4,
              }}
            >
              Tự động phân tích tất cả kịch bản các cảnh trong dự án để tạo Tiêu
              đề SEO, Caption viral và Hashtags xu hướng.
            </p>

            <button
              onClick={handleGenerateMetadata}
              disabled={generatingMetadata || scenes.length === 0}
              style={{
                width: "100%",
                padding: "8px 12px",
                borderRadius: 8,
                background: "linear-gradient(135deg, #EC4899, #8B5CF6)",
                border: "none",
                color: "white",
                fontSize: 11,
                fontWeight: 700,
                cursor:
                  generatingMetadata || scenes.length === 0
                    ? "not-allowed"
                    : "pointer",
                boxShadow: "0 4px 12px rgba(139,92,246,0.2)",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                marginBottom: 12,
              }}
            >
              {generatingMetadata ? (
                <>
                  <Loader
                    size={12}
                    style={{ animation: "spin-slow 1s linear infinite" }}
                  />
                  Đang phân tích kịch bản...
                </>
              ) : (
                <>
                  <Sparkles size={12} fill="white" />
                  Tạo Caption & Hashtags Viral
                </>
              )}
            </button>

            {metadata && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  marginTop: 8,
                }}
              >
                {/* Title */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 600,
                        color: "#8B8B9E",
                        textTransform: "uppercase",
                      }}
                    >
                      Tiêu đề SEO
                    </span>
                    <button
                      onClick={() => handleCopy(metadata.title, "title")}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: copiedField === "title" ? "#10B981" : "#8B8B9E",
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        fontSize: 9,
                      }}
                    >
                      {copiedField === "title" ? (
                        <Check size={10} />
                      ) : (
                        <Copy size={10} />
                      )}
                      {copiedField === "title" ? "Đã copy" : "Copy"}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={metadata.title}
                    readOnly
                    style={{
                      width: "100%",
                      padding: "6px 8px",
                      borderRadius: 6,
                      fontSize: 10,
                      background: "#0B0B0F",
                      border: "1px solid rgba(255,255,255,0.06)",
                      color: "#F1F1F3",
                      outline: "none",
                    }}
                  />
                </div>

                {/* Caption */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 600,
                        color: "#8B8B9E",
                        textTransform: "uppercase",
                      }}
                    >
                      Caption Viral
                    </span>
                    <button
                      onClick={() => handleCopy(metadata.caption, "caption")}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color:
                          copiedField === "caption" ? "#10B981" : "#8B8B9E",
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        fontSize: 9,
                      }}
                    >
                      {copiedField === "caption" ? (
                        <Check size={10} />
                      ) : (
                        <Copy size={10} />
                      )}
                      {copiedField === "caption" ? "Đã copy" : "Copy"}
                    </button>
                  </div>
                  <textarea
                    value={metadata.caption}
                    readOnly
                    rows={4}
                    style={{
                      width: "100%",
                      padding: "6px 8px",
                      borderRadius: 6,
                      fontSize: 10,
                      background: "#0B0B0F",
                      border: "1px solid rgba(255,255,255,0.06)",
                      color: "#F1F1F3",
                      outline: "none",
                      resize: "none",
                      fontFamily: "inherit",
                      lineHeight: 1.4,
                    }}
                  />
                </div>

                {/* Hashtags */}
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 600,
                        color: "#8B8B9E",
                        textTransform: "uppercase",
                      }}
                    >
                      Hashtags Xu Hướng
                    </span>
                    <button
                      onClick={() =>
                        handleCopy(
                          metadata.hashtags.map((h) => `#${h}`).join(" "),
                          "hashtags",
                        )
                      }
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color:
                          copiedField === "hashtags" ? "#10B981" : "#8B8B9E",
                        display: "flex",
                        alignItems: "center",
                        gap: 2,
                        fontSize: 9,
                      }}
                    >
                      {copiedField === "hashtags" ? (
                        <Check size={10} />
                      ) : (
                        <Copy size={10} />
                      )}
                      {copiedField === "hashtags" ? "Đã copy" : "Copy"}
                    </button>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 4,
                      padding: "6px 8px",
                      borderRadius: 6,
                      background: "#0B0B0F",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    {metadata.hashtags.map((tag, idx) => (
                      <span
                        key={idx}
                        style={{
                          fontSize: 9,
                          color: "#EC4899",
                          background: "rgba(236,72,153,0.1)",
                          padding: "2px 6px",
                          borderRadius: 4,
                          border: "1px solid rgba(236,72,153,0.15)",
                        }}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* Batch Actions */}
      <Section
        title="Pipeline Hàng Loạt"
        icon={Zap}
        color="#8B5CF6"
        defaultOpen={false}
      >
        {/* Generate All Audio */}
        <button
          onClick={handleBatchGenerate}
          disabled={generatingAll}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 7,
            padding: "9px 12px",
            borderRadius: 9,
            marginBottom: 8,
            background: "rgba(16,185,129,0.1)",
            border: "1px solid rgba(16,185,129,0.25)",
            cursor: generatingAll ? "wait" : "pointer",
            color: "#10B981",
            fontSize: 12,
            fontWeight: 600,
            transition: "all 0.15s",
          }}
        >
          {generatingAll ? (
            <>
              <Loader
                size={13}
                style={{ animation: "spin-slow 1s linear infinite" }}
              />{" "}
              Đang Tạo... {allProgress}%
            </>
          ) : (
            <>
              <Mic size={13} /> Tạo Toàn Bộ Lồng Tiếng
            </>
          )}
        </button>

        {/* Start Full Batch */}
        <button
          onClick={handleBatchExport}
          disabled={batchLaunching}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 7,
            padding: "11px 12px",
            borderRadius: 9,
            background: batchDone
              ? "linear-gradient(135deg, #059669, #047857)"
              : "linear-gradient(135deg, #8B5CF6, #7C3AED)",
            border: "none",
            cursor: batchLaunching ? "wait" : "pointer",
            color: "white",
            fontSize: 13,
            fontWeight: 700,
            boxShadow: batchDone
              ? "0 6px 20px rgba(16,185,129,0.4)"
              : "0 6px 20px rgba(139,92,246,0.4)",
            transition: "all 0.3s",
          }}
        >
          {batchLaunching ? (
            <>
              <Loader
                size={14}
                style={{ animation: "spin-slow 1s linear infinite" }}
              />{" "}
              Đang Khởi Động...
            </>
          ) : batchDone ? (
            <>
              <CheckCircle2 size={14} /> Đã Thêm Vào Hàng Đợi!
            </>
          ) : (
            <>
              <Zap size={14} fill="white" /> Khởi Động Render Hàng Loạt
            </>
          )}
        </button>

        <div
          style={{
            marginTop: 8,
            fontSize: 10,
            color: "#4B4B5E",
            textAlign: "center",
            lineHeight: 1.5,
          }}
        >
          Tạo video → lồng tiếng → phụ đề → ghép nối với FFmpeg song song
        </div>
      </Section>

      {/* AI Providers */}
      <div
        style={{
          padding: "10px 12px",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        <AIProviderStatus />
      </div>

      {/* Stats */}
      <div style={{ padding: "12px 14px", background: "#0B0B0F" }}>
        <div
          style={{
            fontSize: 10,
            color: "#4B4B5E",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            marginBottom: 8,
          }}
        >
          Trạng Thái Pipeline
        </div>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}
        >
          {[
            {
              label: "Sẵn Sàng",
              val: scenes.filter((s) => s.status === "complete").length,
              color: "#10B981",
            },
            {
              label: "Chờ Xử Lý",
              val: scenes.filter((s) => s.status === "pending").length,
              color: "#8B8B9E",
            },
            {
              label: "Đang Tạo",
              val: scenes.filter((s) => s.isGenerating).length,
              color: "#8B5CF6",
            },
            {
              label: "Tổng Thời Lượng",
              val: `${scenes.reduce((a, s) => a + s.duration, 0)}s`,
              color: "#06B6D4",
            },
          ].map(({ label, val, color }) => (
            <div
              key={label}
              style={{
                padding: "8px 10px",
                borderRadius: 8,
                background: `${color}08`,
                border: `1px solid ${color}15`,
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 700, color }}>{val}</div>
              <div style={{ fontSize: 10, color: "#8B8B9E" }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
