"use client";
import { useState, useEffect, useRef } from "react";
import useEditorStore from "@/store/useEditorStore";
import {
  Wand2,
  Users,
  LayoutTemplate,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  Sparkles,
  Loader,
  RefreshCw,
  Camera,
  Sliders,
  Image,
  Upload,
  Copy,
  Check,
  Star,
  Zap,
  Music,
  Mic,
} from "lucide-react";
import useUpload from "@/utils/useUpload";

const GENRES = [
  {
    id: "short_form",
    label: "TikTok / Reels",
    desc: "≤60s sắc bén",
    icon: "⚡",
  },
  {
    id: "explainer",
    label: "Video Giải Thích",
    desc: "Luồng giáo dục",
    icon: "📖",
  },
  {
    id: "cinematic",
    label: "Điện Ảnh",
    desc: "Kể chuyện kịch tính",
    icon: "🎬",
  },
  {
    id: "sales_promo",
    label: "Quảng Cáo",
    desc: "Tỷ lệ chuyển đổi cao",
    icon: "💰",
  },
];

const CAMERA_MOVEMENTS = [
  "static",
  "pan_left",
  "pan_right",
  "zoom_in",
  "zoom_out",
  "dolly_in",
  "dolly_out",
  "orbit",
  "tilt_up",
  "tilt_down",
];
const SHOT_TYPES = [
  "extreme_wide",
  "wide",
  "medium",
  "close_up",
  "extreme_close_up",
  "overhead",
  "dutch_angle",
];

function TabButton({ label, icon: Icon, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        padding: "10px 4px",
        borderRadius: 10,
        cursor: "pointer",
        background: active ? "rgba(139,92,246,0.15)" : "transparent",
        border: `1px solid ${active ? "rgba(139,92,246,0.3)" : "transparent"}`,
        color: active ? "#8B5CF6" : "#8B8B9E",
        transition: "all 0.15s",
      }}
    >
      <Icon size={16} />
      <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.03em" }}>
        {label}
      </span>
    </button>
  );
}

function ScriptwriterPanel() {
  const {
    genre,
    setGenre,
    scenes,
    addScene,
    setScenes,
    isGeneratingScript,
    setIsGeneratingScript,
  } = useEditorStore();
  const [prompt, setPrompt] = useState("");
  const [sceneCount, setSceneCount] = useState(4);
  const [style, setStyle] = useState("cinematic, professional");
  const [error, setError] = useState(null);
  const [generated, setGenerated] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGeneratingScript(true);
    setError(null);
    try {
      const res = await fetch("/api/scripts/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, genre, sceneCount, style }),
      });
      if (!res.ok) {
        const { error: e } = await res.json();
        throw new Error(e || "Generation failed");
      }
      const { script } = await res.json();
      const newScenes = (script.scenes || []).map((s, i) => ({
        id: `scene-${Date.now()}-${i}`,
        sceneNumber: i + 1,
        script: s.script || "",
        videoPrompt: s.videoPrompt || "",
        videoUrl: null,
        audioUrl: null,
        subtitles: [],
        duration: s.duration || 5,
        status: "pending",
        cameraMovement: s.cameraMovement || "static",
        shotType: s.shotType || "medium",
        isGenerating: false,
        generationStep: null,
        characterId: null,
      }));
      setScenes(newScenes);
      setGenerated(true);
      setTimeout(() => setGenerated(false), 3000);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  return (
    <div
      style={{
        padding: "12px 12px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
        overflowY: "auto",
        flex: 1,
      }}
    >
      {/* Genre */}
      <div>
        <label
          style={{
            fontSize: 11,
            color: "#8B8B9E",
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            display: "block",
            marginBottom: 8,
          }}
        >
          Thể Loại
        </label>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}
        >
          {GENRES.map((g) => (
            <button
              key={g.id}
              onClick={() => setGenre(g.id)}
              style={{
                padding: "8px 10px",
                borderRadius: 9,
                cursor: "pointer",
                textAlign: "left",
                background:
                  genre === g.id
                    ? "rgba(139,92,246,0.12)"
                    : "rgba(255,255,255,0.03)",
                border: `1px solid ${genre === g.id ? "rgba(139,92,246,0.35)" : "rgba(255,255,255,0.05)"}`,
                transition: "all 0.15s",
              }}
            >
              <div style={{ fontSize: 16, marginBottom: 2 }}>{g.icon}</div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: genre === g.id ? "#8B5CF6" : "#F1F1F3",
                }}
              >
                {g.label}
              </div>
              <div style={{ fontSize: 10, color: "#8B8B9E" }}>{g.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Prompt */}
      <div>
        <label
          style={{
            fontSize: 11,
            color: "#8B8B9E",
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            display: "block",
            marginBottom: 8,
          }}
        >
          Ý Tưởng Video
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Mô tả ý tưởng video của bạn... vd: 'Video truyền cảm hứng về thói quen buổi sáng'"
          rows={3}
          style={{
            width: "100%",
            padding: "12px 12px",
            background: "#0B0B0F",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 10,
            color: "#F1F1F3",
            fontSize: 12,
            lineHeight: 1.6,
            outline: "none",
            resize: "vertical",
            fontFamily: "inherit",
          }}
          onFocus={(e) => (e.target.style.borderColor = "rgba(139,92,246,0.4)")}
          onBlur={(e) =>
            (e.target.style.borderColor = "rgba(255,255,255,0.07)")
          }
        />
      </div>

      {/* Scene Count + Style */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div>
          <label
            style={{
              fontSize: 11,
              color: "#8B8B9E",
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              display: "block",
              marginBottom: 6,
            }}
          >
            Số Cảnh
          </label>
          <select
            value={sceneCount}
            onChange={(e) => setSceneCount(parseInt(e.target.value))}
            style={{
              width: "100%",
              padding: "8px 10px",
              background: "#0B0B0F",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 8,
              color: "#F1F1F3",
              fontSize: 12,
              outline: "none",
            }}
          >
            {[2, 3, 4, 5, 6, 8].map((n) => (
              <option key={n} value={n}>
                {n} cảnh
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            style={{
              fontSize: 11,
              color: "#8B8B9E",
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              display: "block",
              marginBottom: 6,
            }}
          >
            Phong Cách
          </label>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            style={{
              width: "100%",
              padding: "8px 10px",
              background: "#0B0B0F",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 8,
              color: "#F1F1F3",
              fontSize: 12,
              outline: "none",
            }}
          >
            {[
              { value: "cinematic, professional", label: "Điện ảnh chuyên nghiệp 🎬" },
              { value: "documentary", label: "Phim tài liệu thực tế 📖" },
              { value: "animation style", label: "Hoạt hình / Anime 🎨" },
              { value: "corporate clean", label: "Doanh nghiệp thanh lịch 💼" },
              { value: "dark dramatic", label: "Kịch tính, u tối 🎭" },
              { value: "bright energetic", label: "Sáng sủa, năng động ⚡" },
            ].map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: "10px 12px",
            borderRadius: 8,
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.2)",
            color: "#EF4444",
            fontSize: 11,
          }}
        >
          {error}
        </div>
      )}

      <button
        onClick={handleGenerate}
        disabled={isGeneratingScript || !prompt.trim()}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          padding: "11px 16px",
          borderRadius: 10,
          background: isGeneratingScript
            ? "rgba(139,92,246,0.3)"
            : "linear-gradient(135deg, #8B5CF6, #7C3AED)",
          border: "none",
          cursor:
            isGeneratingScript || !prompt.trim() ? "not-allowed" : "pointer",
          color: "white",
          fontSize: 13,
          fontWeight: 600,
          boxShadow: isGeneratingScript
            ? "none"
            : "0 6px 20px rgba(139,92,246,0.4)",
          opacity: !prompt.trim() ? 0.5 : 1,
          transition: "all 0.2s",
        }}
      >
        {isGeneratingScript ? (
          <>
            <Loader
              size={15}
              style={{ animation: "spin-slow 1s linear infinite" }}
            />{" "}
            Đang Tạo Kịch Bản...
          </>
        ) : generated ? (
          <>
            <Check size={15} /> Đã Tạo Kịch Bản!
          </>
        ) : (
          <>
            <Sparkles size={15} /> Tạo Kịch Bản AI
          </>
        )}
      </button>

      {/* Scene List Preview */}
      <div>
        <div
          style={{
            fontSize: 11,
            color: "#8B8B9E",
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            marginBottom: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span>Kịch Bản Cảnh ({scenes.length})</span>
          <button
            onClick={() => addScene({})}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#8B5CF6",
              display: "flex",
              alignItems: "center",
              gap: 3,
              fontSize: 11,
            }}
          >
            <Plus size={12} /> Thêm
          </button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {scenes.map((scene, i) => (
            <SceneScriptItem key={scene.id} scene={scene} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

function SceneScriptItem({ scene, index }) {
  const { selectedSceneId, setSelectedScene, updateScene, deleteScene } =
    useEditorStore();
  const [expanded, setExpanded] = useState(false);
  const isSelected = selectedSceneId === scene.id;

  const statusColors = {
    pending: "#4B4B5E",
    generating: "#8B5CF6",
    complete: "#10B981",
    error: "#EF4444",
  };

  return (
    <div
      style={{
        borderRadius: 10,
        background: isSelected
          ? "rgba(139,92,246,0.1)"
          : "rgba(255,255,255,0.03)",
        border: `1px solid ${isSelected ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.05)"}`,
        overflow: "hidden",
        transition: "all 0.15s",
      }}
    >
      <div
        style={{
          padding: "8px 10px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
        onClick={() => {
          setSelectedScene(scene.id);
          setExpanded(!expanded);
        }}
      >
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 6,
            background: isSelected
              ? "rgba(139,92,246,0.2)"
              : "rgba(255,255,255,0.05)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 10,
            fontWeight: 700,
            color: isSelected ? "#8B5CF6" : "#8B8B9E",
            flexShrink: 0,
          }}
        >
          S{scene.sceneNumber}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 11,
              color: "#F1F1F3",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {scene.script || "Cảnh trống..."}
          </div>
          <div style={{ fontSize: 10, color: "#8B8B9E", marginTop: 1 }}>
            {scene.duration}s • {scene.shotType}
          </div>
        </div>
        <div
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: statusColors[scene.status],
            flexShrink: 0,
          }}
        />
        {expanded ? (
          <ChevronDown size={12} color="#8B8B9E" />
        ) : (
          <ChevronRight size={12} color="#8B8B9E" />
        )}
      </div>

      {expanded && (
        <div
          style={{ padding: "0 10px 10px" }}
          onClick={(e) => e.stopPropagation()}
        >
          <textarea
            value={scene.script}
            onChange={(e) => updateScene(scene.id, { script: e.target.value })}
            rows={3}
            placeholder="Kịch bản / lời thoại..."
            style={{
              width: "100%",
              padding: "8px",
              borderRadius: 7,
              fontSize: 11,
              background: "rgba(0,0,0,0.3)",
              border: "1px solid rgba(255,255,255,0.07)",
              color: "#F1F1F3",
              outline: "none",
              resize: "none",
              fontFamily: "inherit",
              lineHeight: 1.5,
            }}
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 6,
              marginTop: 6,
            }}
          >
            <select
              value={scene.cameraMovement}
              onChange={(e) =>
                updateScene(scene.id, { cameraMovement: e.target.value })
              }
              style={{
                padding: "5px 7px",
                borderRadius: 6,
                fontSize: 10,
                background: "#0B0B0F",
                border: "1px solid rgba(255,255,255,0.07)",
                color: "#F1F1F3",
                outline: "none",
              }}
            >
              {CAMERA_MOVEMENTS.map((m) => (
                <option key={m} value={m}>
                  {m.replace(/_/g, " ")}
                </option>
              ))}
            </select>
            <select
              value={scene.shotType}
              onChange={(e) =>
                updateScene(scene.id, { shotType: e.target.value })
              }
              style={{
                padding: "5px 7px",
                borderRadius: 6,
                fontSize: 10,
                background: "#0B0B0F",
                border: "1px solid rgba(255,255,255,0.07)",
                color: "#F1F1F3",
                outline: "none",
              }}
            >
              {SHOT_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>
          <div
            style={{
              display: "flex",
              gap: 6,
              marginTop: 6,
              alignItems: "center",
            }}
          >
            <label style={{ fontSize: 10, color: "#8B8B9E", flexShrink: 0 }}>
              Thời lượng: {scene.duration}s
            </label>
            <input
              type="range"
              min={2}
              max={30}
              value={scene.duration}
              onChange={(e) =>
                updateScene(scene.id, { duration: parseInt(e.target.value) })
              }
              style={{ flex: 1 }}
            />
            <button
              onClick={() => deleteScene(scene.id)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#EF4444",
                flexShrink: 0,
              }}
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function CharactersPanel() {
  const {
    characters,
    addCharacter,
    updateCharacter,
    deleteCharacter,
    selectedCharacterId,
    setSelectedCharacter,
  } = useEditorStore();
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [upload, { loading: uploading }] = useUpload();

  const handleCreate = () => {
    if (!newName.trim()) return;
    addCharacter({ name: newName });
    setNewName("");
    setCreating(false);
  };

  const handleImageUpload = async (charId) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const { url, error } = await upload({ url: ev.target.result });
        if (!error && url) updateCharacter(charId, { referenceImageUrl: url });
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  return (
    <div style={{ padding: "16px 14px", overflowY: "auto", flex: 1 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <span
          style={{
            fontSize: 11,
            color: "#8B8B9E",
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          Nhân Vật ({characters.length})
        </span>
        <button
          onClick={() => setCreating(!creating)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            padding: "5px 10px",
            borderRadius: 7,
            background: "rgba(139,92,246,0.12)",
            border: "1px solid rgba(139,92,246,0.25)",
            cursor: "pointer",
            color: "#8B5CF6",
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          <Plus size={12} /> Thêm
        </button>
      </div>

      {creating && (
        <div
          style={{
            marginBottom: 12,
            padding: 10,
            borderRadius: 10,
            background: "rgba(139,92,246,0.08)",
            border: "1px solid rgba(139,92,246,0.2)",
          }}
        >
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Tên nhân vật..."
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            style={{
              width: "100%",
              padding: "8px 10px",
              borderRadius: 7,
              fontSize: 12,
              background: "#0B0B0F",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#F1F1F3",
              outline: "none",
              marginBottom: 8,
            }}
          />
          <div style={{ display: "flex", gap: 6 }}>
            <button
              onClick={handleCreate}
              style={{
                flex: 1,
                padding: "7px",
                borderRadius: 7,
                fontSize: 11,
                fontWeight: 600,
                background: "rgba(139,92,246,0.8)",
                border: "none",
                cursor: "pointer",
                color: "white",
              }}
            >
              Tạo
            </button>
            <button
              onClick={() => setCreating(false)}
              style={{
                flex: 1,
                padding: "7px",
                borderRadius: 7,
                fontSize: 11,
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                cursor: "pointer",
                color: "#8B8B9E",
              }}
            >
              Hủy
            </button>
          </div>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {characters.map((char) => (
          <CharacterCard
            key={char.id}
            character={char}
            isSelected={selectedCharacterId === char.id}
            onSelect={() =>
              setSelectedCharacter(
                selectedCharacterId === char.id ? null : char.id,
              )
            }
            onUpdate={(updates) => updateCharacter(char.id, updates)}
            onDelete={() => deleteCharacter(char.id)}
            onUploadImage={() => handleImageUpload(char.id)}
          />
        ))}
        {characters.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "32px 16px",
              color: "#4B4B5E",
            }}
          >
            <Users
              size={32}
              style={{ display: "block", margin: "0 auto 8px", opacity: 0.4 }}
            />
            <div style={{ fontSize: 12 }}>Chưa có nhân vật</div>
            <div style={{ fontSize: 11, marginTop: 4 }}>
              Thêm nhân vật để đảm bảo tính nhất quán trong các cảnh
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CharacterCard({
  character,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  onUploadImage,
}) {
  const [expanded, setExpanded] = useState(false);
  const genderColors = {
    male: "#06B6D4",
    female: "#EC4899",
    neutral: "#8B5CF6",
  };

  return (
    <div
      style={{
        borderRadius: 12,
        background: isSelected
          ? "rgba(139,92,246,0.08)"
          : "rgba(255,255,255,0.03)",
        border: `1px solid ${isSelected ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.05)"}`,
        overflow: "hidden",
        transition: "all 0.15s",
      }}
    >
      <div
        style={{
          padding: "10px 12px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        {/* Avatar */}
        <div
          onClick={onUploadImage}
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            flexShrink: 0,
            cursor: "pointer",
            background: character.referenceImageUrl
              ? `url(${character.referenceImageUrl}) center/cover`
              : `rgba(${isSelected ? "139,92,246" : "255,255,255"},0.08)`,
            border: `2px solid ${isSelected ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.08)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
          }}
          title="Click to upload reference image"
        >
          {!character.referenceImageUrl && <Upload size={14} color="#8B8B9E" />}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input
              value={character.name}
              onChange={(e) => onUpdate({ name: e.target.value })}
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#F1F1F3",
                fontSize: 13,
                fontWeight: 600,
                width: "100%",
                cursor: "text",
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                fontSize: 10,
                color: genderColors[character.gender],
                fontWeight: 500,
              }}
            >
              {character.gender}
            </span>
            <span style={{ fontSize: 10, color: "#4B4B5E" }}>•</span>
            <span style={{ fontSize: 10, color: "#8B8B9E" }}>
              {character.ageRange?.replace(/_/g, " ")}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 4 }}>
          <button
            onClick={onSelect}
            style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              background: isSelected
                ? "rgba(139,92,246,0.2)"
                : "rgba(255,255,255,0.05)",
              border: `1px solid ${isSelected ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.08)"}`,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title={isSelected ? "Deselect" : "Set as active character"}
          >
            <Star
              size={11}
              color={isSelected ? "#8B5CF6" : "#8B8B9E"}
              fill={isSelected ? "#8B5CF6" : "none"}
            />
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.06)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Sliders size={11} color="#8B8B9E" />
          </button>
        </div>
      </div>

      {expanded && (
        <div
          style={{
            padding: "0 12px 12px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <textarea
            value={character.description}
            onChange={(e) => onUpdate({ description: e.target.value })}
            placeholder="Mô tả ngoại hình (tóc, trang phục, phong cách)..."
            rows={2}
            style={{
              width: "100%",
              padding: "7px 9px",
              borderRadius: 7,
              fontSize: 11,
              background: "rgba(0,0,0,0.3)",
              border: "1px solid rgba(255,255,255,0.07)",
              color: "#F1F1F3",
              outline: "none",
              resize: "none",
              fontFamily: "inherit",
            }}
          />
          <textarea
            value={character.promptModifiers}
            onChange={(e) => onUpdate({ promptModifiers: e.target.value })}
            placeholder="Modifier prompt AI (được chèn vào mỗi cảnh để đảm bảo nhất quán)..."
            rows={2}
            style={{
              width: "100%",
              padding: "7px 9px",
              borderRadius: 7,
              fontSize: 11,
              background: "rgba(139,92,246,0.04)",
              border: "1px solid rgba(139,92,246,0.12)",
              color: "#F1F1F3",
              outline: "none",
              resize: "none",
              fontFamily: "inherit",
            }}
          />
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}
          >
            <select
              value={character.gender}
              onChange={(e) => onUpdate({ gender: e.target.value })}
              style={{
                padding: "6px 8px",
                borderRadius: 6,
                fontSize: 11,
                background: "#0B0B0F",
                border: "1px solid rgba(255,255,255,0.07)",
                color: "#F1F1F3",
                outline: "none",
              }}
            >
              {["male", "female", "neutral", "non-binary"].map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <select
              value={character.ageRange}
              onChange={(e) => onUpdate({ ageRange: e.target.value })}
              style={{
                padding: "6px 8px",
                borderRadius: 6,
                fontSize: 11,
                background: "#0B0B0F",
                border: "1px solid rgba(255,255,255,0.07)",
                color: "#F1F1F3",
                outline: "none",
              }}
            >
              {["teen", "young_adult", "adult", "middle_aged", "senior"].map(
                (a) => (
                  <option key={a} value={a}>
                    {a.replace(/_/g, " ")}
                  </option>
                ),
              )}
            </select>
          </div>
          <button
            onClick={onDelete}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 10px",
              borderRadius: 7,
              border: "none",
              cursor: "pointer",
              background: "rgba(239,68,68,0.1)",
              color: "#EF4444",
              fontSize: 11,
              fontWeight: 500,
            }}
          >
            <Trash2 size={12} /> Xóa Nhân Vật
          </button>
        </div>
      )}
    </div>
  );
}

function VoicesPanel() {
  const { selectedVoice, setSelectedVoice } = useEditorStore();
  const [voices, setVoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [langFilter, setLangFilter] = useState("All");
  const [genderFilter, setGenderFilter] = useState("All");
  const [playingUrl, setPlayingUrl] = useState(null);
  
  const audioRef = useRef(null);

  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.onended = () => setPlayingUrl(null);

    const fetchVoices = async () => {
      try {
        const res = await fetch("/api/voices");
        if (res.ok) {
          const data = await res.json();
          setVoices(data.voices || []);
        }
      } catch (e) {
        console.error("Failed to load voices:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchVoices();

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handlePreview = (e, url) => {
    e.stopPropagation();
    if (!url) return;
    if (playingUrl === url) {
      audioRef.current.pause();
      setPlayingUrl(null);
    } else {
      audioRef.current.src = url;
      audioRef.current.play();
      setPlayingUrl(url);
    }
  };

  const filteredVoices = voices.filter((v) => {
    const langMatch = langFilter === "All" || v.language_code === langFilter;
    const genderMatch = genderFilter === "All" || v.gender === genderFilter;
    return langMatch && genderMatch;
  });

  const getLangLabel = (code) => {
    switch(code) {
      case 'vi-VN': return 'Tiếng Việt 🇻🇳';
      case 'en-US': return 'Tiếng Anh 🇺🇸';
      case 'ja-JP': return 'Tiếng Nhật 🇯🇵';
      case 'ko-KR': return 'Tiếng Hàn 🇰🇷';
      case 'fr-FR': return 'Tiếng Pháp 🇫🇷';
      default: return code;
    }
  };

  return (
    <div style={{ padding: "16px 14px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ fontSize: 11, color: "#8B8B9E", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        Thư Viện Giọng Đọc AI
      </div>

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          style={{ flex: 1, padding: "6px 10px", background: "#0B0B0F", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 8, color: "#F1F1F3", fontSize: 11, outline: "none" }}
        >
          <option value="All">Tất cả ngôn ngữ</option>
          <option value="vi-VN">Tiếng Việt 🇻🇳</option>
          <option value="en-US">Tiếng Anh 🇺🇸</option>
          <option value="ja-JP">Tiếng Nhật 🇯🇵</option>
          <option value="ko-KR">Tiếng Hàn 🇰🇷</option>
          <option value="fr-FR">Tiếng Pháp 🇫🇷</option>
        </select>
        
        <select
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value)}
          style={{ flex: 1, padding: "6px 10px", background: "#0B0B0F", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 8, color: "#F1F1F3", fontSize: 11, outline: "none" }}
        >
          <option value="All">Tất cả giới tính</option>
          <option value="male">Nam 👦</option>
          <option value="female">Nữ 👧</option>
        </select>
      </div>

      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 0", gap: 8, color: "#8B8B9E", fontSize: 12 }}>
          <Loader size={14} style={{ animation: "spin-slow 1s linear infinite" }} />
          Đang tải danh sách...
        </div>
      ) : filteredVoices.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 0", color: "#4B4B5E", fontSize: 11 }}>
          Không tìm thấy giọng đọc phù hợp
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {filteredVoices.map((v) => {
            const isActive = selectedVoice === v.provider_voice_id;
            return (
              <div
                key={v.id}
                onClick={() => setSelectedVoice(v.provider_voice_id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 10px",
                  borderRadius: 10,
                  cursor: "pointer",
                  background: isActive ? "rgba(16,185,129,0.1)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${isActive ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.05)"}`,
                  transition: "all 0.15s"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                  <button
                    onClick={(e) => handlePreview(e, v.preview_url)}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      background: "rgba(255,255,255,0.05)",
                      border: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: playingUrl === v.preview_url ? "#10B981" : "#8B8B9E",
                    }}
                  >
                    {playingUrl === v.preview_url ? <span style={{ fontSize: 10 }}>⏸</span> : <span style={{ fontSize: 10 }}>▶</span>}
                  </button>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: isActive ? "#10B981" : "#F1F1F3" }}>
                      {v.name} {v.gender === 'male' ? '👦' : '👧'}
                    </div>
                    <div style={{ fontSize: 9, color: "#8B8B9E", marginTop: 2 }}>
                      {getLangLabel(v.language_code)} · {v.provider.toUpperCase()}
                    </div>
                  </div>
                </div>
                {isActive && <span style={{ fontSize: 11, color: "#10B981", fontWeight: 600 }}>Đang dùng</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MusicPanel() {
  const { backgroundMusicUrl, setBackgroundMusicUrl, backgroundMusicVolume, setBackgroundMusicVolume } = useEditorStore();
  const [music, setMusic] = useState([]);
  const [loading, setLoading] = useState(true);
  const [genreFilter, setGenreFilter] = useState("All");
  const [playingUrl, setPlayingUrl] = useState(null);

  const audioRef = useRef(null);

  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current.onended = () => setPlayingUrl(null);

    const fetchMusic = async () => {
      try {
        const res = await fetch("/api/music");
        if (res.ok) {
          const data = await res.json();
          setMusic(data.music || []);
        }
      } catch (e) {
        console.error("Failed to load background music:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchMusic();

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handlePreview = (e, url) => {
    e.stopPropagation();
    if (!url) return;
    if (playingUrl === url) {
      audioRef.current.pause();
      setPlayingUrl(null);
    } else {
      audioRef.current.src = url;
      audioRef.current.play();
      setPlayingUrl(url);
    }
  };

  const filteredMusic = music.filter((m) => {
    return genreFilter === "All" || m.genre === genreFilter;
  });

  const formatDuration = (sec) => {
    const min = Math.floor(sec / 60);
    const remainder = sec % 60;
    return `${min}:${String(remainder).padStart(2, '0')}`;
  };

  return (
    <div style={{ padding: "16px 14px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ fontSize: 11, color: "#8B8B9E", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        Kho Nhạc Nền Miễn Phí
      </div>

      <div style={{ display: "flex", gap: 4, overflowX: "auto", paddingBottom: 4 }}>
        {["All", "Vibrant", "Cinematic", "Tech", "Acoustic"].map((g) => (
          <button
            key={g}
            onClick={() => setGenreFilter(g)}
            style={{
              padding: "4px 10px",
              borderRadius: 6,
              background: genreFilter === g ? "rgba(139,92,246,0.15)" : "rgba(255,255,255,0.03)",
              border: `1px solid ${genreFilter === g ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.05)"}`,
              color: genreFilter === g ? "#8B5CF6" : "#8B8B9E",
              fontSize: 10,
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap"
            }}
          >
            {g === "All" ? "Tất Cả" : g}
          </button>
        ))}
      </div>

      <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10, padding: 10 }}>
        <div style={{ display: "flex", justifyContext: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 10, color: "#8B8B9E", fontWeight: 500 }}>Âm lượng nhạc nền</span>
          <span style={{ fontSize: 10, color: "#8B5CF6", fontWeight: 600 }}>{Math.round(backgroundMusicVolume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={backgroundMusicVolume}
          onChange={(e) => setBackgroundMusicVolume(parseFloat(e.target.value))}
          style={{ width: "100%", accentColor: "#8B5CF6" }}
        />
      </div>

      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 0", gap: 8, color: "#8B8B9E", fontSize: 12 }}>
          <Loader size={14} style={{ animation: "spin-slow 1s linear infinite" }} />
          Đang tải kho nhạc...
        </div>
      ) : filteredMusic.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 0", color: "#4B4B5E", fontSize: 11 }}>
          Không tìm thấy bài hát phù hợp
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {filteredMusic.map((m) => {
            const isActive = backgroundMusicUrl === m.audio_url;
            return (
              <div
                key={m.id}
                onClick={() => setBackgroundMusicUrl(isActive ? null : m.audio_url)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 10px",
                  borderRadius: 10,
                  cursor: "pointer",
                  background: isActive ? "rgba(139,92,246,0.08)" : "rgba(255,255,255,0.03)",
                  border: `1px solid ${isActive ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.05)"}`,
                  transition: "all 0.15s"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                  <button
                    onClick={(e) => handlePreview(e, m.audio_url)}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      background: "rgba(255,255,255,0.05)",
                      border: "none",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: playingUrl === m.audio_url ? "#8B5CF6" : "#8B8B9E",
                    }}
                  >
                    {playingUrl === m.audio_url ? <span style={{ fontSize: 10 }}>⏸</span> : <span style={{ fontSize: 10 }}>▶</span>}
                  </button>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: isActive ? "#8B5CF6" : "#F1F1F3" }}>
                      {m.title}
                    </div>
                    <div style={{ fontSize: 9, color: "#8B8B9E", marginTop: 2 }}>
                      {m.artist} · {m.genre} · {formatDuration(m.duration_seconds)}
                    </div>
                  </div>
                </div>
                {isActive ? (
                  <span style={{ fontSize: 10, color: "#8B5CF6", fontWeight: 600 }}>Đang dùng</span>
                ) : (
                  <span style={{ fontSize: 9, color: "#4B4B5E" }}>Nhấp để dùng</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TemplatesPanel() {
  const { setGenre, setScenes } = useEditorStore();
  const templates = [
    {
      name: "Ra Mắt Sản Phẩm Viral",
      genre: "sales_promo",
      emoji: "🚀",
      scenes: 4,
      desc: "Hook → Vấn Đề → Giải Pháp → CTA",
      color: "#F59E0B",
    },
    {
      name: "Thói Quen Buổi Sáng",
      genre: "short_form",
      emoji: "☀️",
      scenes: 6,
      desc: "Nội dung lifestyle nhanh",
      color: "#8B5CF6",
    },
    {
      name: "Giải Thích Công Nghệ",
      genre: "explainer",
      emoji: "💻",
      scenes: 5,
      desc: "Phân tích giáo dục rõ ràng",
      color: "#06B6D4",
    },
    {
      name: "Câu Chuyện Thương Hiệu",
      genre: "cinematic",
      emoji: "🎬",
      scenes: 6,
      desc: "Cung bậc cảm xúc",
      color: "#EC4899",
    },
    {
      name: "Series 3 Mẹo AI",
      genre: "short_form",
      emoji: "🤖",
      scenes: 3,
      desc: "Định dạng danh sách giáo dục",
      color: "#10B981",
    },
    {
      name: "Trước & Sau",
      genre: "sales_promo",
      emoji: "✨",
      scenes: 4,
      desc: "Trình bày biến đổi",
      color: "#F59E0B",
    },
  ];

  const applyTemplate = (tpl) => {
    setGenre(tpl.genre);
    const demoScenes = Array.from({ length: tpl.scenes }, (_, i) => ({
      id: `scene-${Date.now()}-${i}`,
      sceneNumber: i + 1,
      script: `Kịch bản cảnh ${i + 1} cho template "${tpl.name}"`,
      videoPrompt: `Cảnh ${i + 1} visual — ${tpl.desc}, cinematic quality, 4K`,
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
    }));
    setScenes(demoScenes);
  };

  return (
    <div style={{ padding: "16px 14px", overflowY: "auto", flex: 1 }}>
      <div
        style={{
          fontSize: 11,
          color: "#8B8B9E",
          fontWeight: 600,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          marginBottom: 12,
        }}
      >
        Mẫu Bắt Đầu Nhanh
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {templates.map((tpl) => (
          <button
            key={tpl.name}
            onClick={() => applyTemplate(tpl)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 10,
              cursor: "pointer",
              textAlign: "left",
              width: "100%",
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.05)",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = `${tpl.color}10`;
              e.currentTarget.style.borderColor = `${tpl.color}30`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.03)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)";
            }}
          >
            <span style={{ fontSize: 20, flexShrink: 0 }}>{tpl.emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#F1F1F3" }}>
                {tpl.name}
              </div>
              <div style={{ fontSize: 10, color: "#8B8B9E", marginTop: 2 }}>
                {tpl.scenes} cảnh · {tpl.desc}
              </div>
            </div>
            <ChevronRight size={13} color="#8B8B9E" />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function LeftPanel({ projectId }) {
  const [tab, setTab] = useState("script");

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#0E0E15",
      }}
    >
      {/* Tabs */}
      <div
        style={{
          padding: "10px 10px 0",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          display: "flex",
          gap: 4,
        }}
      >
        <TabButton
          label="Kịch Bản"
          icon={Wand2}
          active={tab === "script"}
          onClick={() => setTab("script")}
        />
        <TabButton
          label="Nhân Vật"
          icon={Users}
          active={tab === "chars"}
          onClick={() => setTab("chars")}
        />
        <TabButton
          label="Giọng Đọc"
          icon={Mic}
          active={tab === "voices"}
          onClick={() => setTab("voices")}
        />
        <TabButton
          label="Nhạc Nền"
          icon={Music}
          active={tab === "music"}
          onClick={() => setTab("music")}
        />
        <TabButton
          label="Mẫu"
          icon={LayoutTemplate}
          active={tab === "templates"}
          onClick={() => setTab("templates")}
        />
      </div>

      {/* Panel Content */}
      <div
        style={{
          flex: 1,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {tab === "script" && <ScriptwriterPanel />}
        {tab === "chars" && <CharactersPanel />}
        {tab === "voices" && <VoicesPanel />}
        {tab === "music" && <MusicPanel />}
        {tab === "templates" && <TemplatesPanel />}
      </div>
    </div>
  );
}
