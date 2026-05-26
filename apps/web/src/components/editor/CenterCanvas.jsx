"use client";
import { useState, useEffect, useRef } from "react";
import useEditorStore from "@/store/useEditorStore";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Maximize2,
  Subtitles,
  RefreshCw,
  Loader,
  CheckCircle2,
  AlertCircle,
  Clock,
  Video,
  Mic,
  Wand2,
  ChevronDown,
  GripVertical,
  Trash2,
  Copy,
  Sparkles,
  Zap,
} from "lucide-react";

function VideoPreviewPane({ scene, aspectRatio }) {
  const isPortrait = aspectRatio === "9:16";
  const isSquare = aspectRatio === "1:1";

  const width = isPortrait ? 270 : isSquare ? 320 : 480;
  const height = isPortrait ? 480 : isSquare ? 320 : 270;

  return (
    <div
      style={{
        width,
        height,
        background: "#050508",
        borderRadius: 16,
        border: "1px solid rgba(139,92,246,0.2)",
        overflow: "hidden",
        position: "relative",
        boxShadow:
          "0 0 0 1px rgba(139,92,246,0.1), 0 20px 60px rgba(0,0,0,0.6)",
        flexShrink: 0,
      }}
    >
      {scene?.videoUrl ? (
        <video
          src={scene.videoUrl}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          autoPlay
          loop
          muted
          playsInline
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            background: scene?.isGenerating
              ? "linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(11,11,15,0) 100%)"
              : "linear-gradient(135deg, rgba(255,255,255,0.02) 0%, rgba(11,11,15,0) 100%)",
          }}
        >
          {scene?.isGenerating ? (
            <>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: "rgba(139,92,246,0.15)",
                  border: "1px solid rgba(139,92,246,0.3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  animation: "pulse-glow 1.5s ease-in-out infinite",
                }}
              >
                <Loader
                  size={24}
                  color="#8B5CF6"
                  style={{ animation: "spin-slow 1s linear infinite" }}
                />
              </div>
              <div style={{ textAlign: "center" }}>
                <div
                  style={{ fontSize: 13, color: "#8B5CF6", fontWeight: 600 }}
                >
                  {scene.generationStep || "Đang Tạo..."}
                </div>
                <div style={{ fontSize: 11, color: "#8B8B9E", marginTop: 4 }}>
                  AI đang tạo cảnh của bạn
                </div>
              </div>
              {/* Scanning line */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  height: 2,
                  background:
                    "linear-gradient(90deg, transparent, rgba(139,92,246,0.8), transparent)",
                  animation: "scan 2s linear infinite",
                  top: 0,
                }}
              />
            </>
          ) : (
            <>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Video size={20} color="#4B4B5E" />
              </div>
              <div style={{ textAlign: "center", padding: "0 24px" }}>
                <div
                  style={{ fontSize: 12, color: "#4B4B5E", fontWeight: 500 }}
                >
                  Chưa có video
                </div>
                <div
                  style={{
                    fontSize: 10,
                    color: "#2B2B3E",
                    marginTop: 4,
                    lineHeight: 1.5,
                  }}
                >
                  {scene?.videoPrompt
                    ? `"${scene.videoPrompt.substring(0, 60)}..."`
                    : "Thêm video prompt để tạo video"}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Overlays */}
      {/* Scene number badge */}
      <div
        style={{
          position: "absolute",
          top: 10,
          left: 10,
          background: "rgba(0,0,0,0.6)",
          backdropFilter: "blur(8px)",
          borderRadius: 6,
          padding: "3px 8px",
          fontSize: 11,
          fontWeight: 600,
          color: "#8B5CF6",
          border: "1px solid rgba(139,92,246,0.2)",
        }}
      >
        S{scene?.sceneNumber || 1}
      </div>

      {/* Duration badge */}
      <div
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          background: "rgba(0,0,0,0.6)",
          backdropFilter: "blur(8px)",
          borderRadius: 6,
          padding: "3px 8px",
          fontSize: 11,
          color: "#8B8B9E",
          display: "flex",
          alignItems: "center",
          gap: 4,
        }}
      >
        <Clock size={10} />
        {scene?.duration || 5}s
      </div>

      {/* Subtitle overlay */}
      {scene?.subtitles?.length > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: 16,
            left: 12,
            right: 12,
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "inline-block",
              background: "rgba(0,0,0,0.75)",
              backdropFilter: "blur(4px)",
              padding: "5px 12px",
              borderRadius: 6,
              fontSize: 13,
              color: "white",
              fontWeight: 500,
              lineHeight: 1.4,
            }}
          >
            {scene.subtitles[0]?.text || ""}
          </div>
        </div>
      )}

      {/* Status indicator */}
      {scene?.status === "complete" && (
        <div
          style={{
            position: "absolute",
            bottom: 10,
            left: 10,
            background: "rgba(16,185,129,0.15)",
            border: "1px solid rgba(16,185,129,0.3)",
            borderRadius: 6,
            padding: "3px 8px",
            display: "flex",
            alignItems: "center",
            gap: 4,
            fontSize: 10,
            color: "#10B981",
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={10} /> Sẵn Sàng
        </div>
      )}
    </div>
  );
}

function TransportControls({
  currentTime,
  duration,
  onSeek,
  isPlaying,
  onTogglePlay,
}) {
  const formatTime = (s) => {
    const min = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${min}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div
      style={{
        padding: "10px 16px",
        background: "rgba(13,13,19,0.8)",
        borderTop: "1px solid rgba(255,255,255,0.05)",
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <button
          onClick={() => onSeek(0)}
          style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <SkipBack size={12} color="#8B8B9E" />
        </button>

        <button
          onClick={onTogglePlay}
          style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            background: isPlaying
              ? "linear-gradient(135deg, #10B981, #059669)"
              : "linear-gradient(135deg, #8B5CF6, #7C3AED)",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 4px 14px ${isPlaying ? "rgba(16,185,129,0.4)" : "rgba(139,92,246,0.4)"}`,
            transition: "all 0.2s",
          }}
        >
          {isPlaying ? (
            <Pause size={14} color="white" fill="white" />
          ) : (
            <Play size={14} color="white" fill="white" />
          )}
        </button>

        <button
          onClick={() => onSeek(duration)}
          style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <SkipForward size={12} color="#8B8B9E" />
        </button>
      </div>

      {/* Progress bar */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 10, color: "#8B8B9E", minWidth: 32 }}>
          {formatTime(currentTime)}
        </span>
        <div
          style={{
            flex: 1,
            height: 4,
            borderRadius: 2,
            background: "rgba(255,255,255,0.08)",
            position: "relative",
            cursor: "pointer",
          }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = (e.clientX - rect.left) / rect.width;
            onSeek(ratio * duration);
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`,
              background: "linear-gradient(90deg, #8B5CF6, #06B6D4)",
              borderRadius: 2,
              transition: "width 0.1s",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "50%",
              transform: "translate(-50%, -50%)",
              left: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`,
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "#8B5CF6",
              boxShadow: "0 0 8px rgba(139,92,246,0.6)",
            }}
          />
        </div>
        <span style={{ fontSize: 10, color: "#8B8B9E", minWidth: 32 }}>
          {formatTime(duration)}
        </span>
      </div>

      <div style={{ display: "flex", gap: 4 }}>
        <button
          style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.06)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Subtitles size={12} color="#8B8B9E" />
        </button>
        <button
          style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.06)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Maximize2 size={12} color="#8B8B9E" />
        </button>
      </div>
    </div>
  );
}

function SceneGenerateButton({ scene }) {
  const {
    updateScene,
    setSceneGenerating,
    characters,
    selectedCharacterId,
    selectedVoice,
  } = useEditorStore();
  const [generating, setGenerating] = useState(false);
  const [step, setStep] = useState("");
  const [error, setError] = useState(null);
  const [pollProgress, setPollProgress] = useState(null);
  const pollingRef = useRef(null);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, []);

  const pollReplicateUntilDone = (predictionId, sceneId) => {
    let polls = 0;
    const maxPolls = 120;
    pollingRef.current = setInterval(async () => {
      polls++;
      if (polls > maxPolls) {
        clearInterval(pollingRef.current);
        setGenerating(false);
        setSceneGenerating(scene.id, false, null);
        updateScene(scene.id, { status: 'error' });
        setError('Hết thời gian chờ Replicate (6 phút)');
        return;
      }
      try {
        const params = new URLSearchParams({ predictionId });
        if (sceneId) params.set('sceneId', sceneId);
        const res = await fetch(`/api/scenes/poll-replicate?${params}`);
        if (!res.ok) return;
        const data = await res.json();
        setPollProgress(data.status);
        setSceneGenerating(scene.id, true, `Replicate: ${data.status}...`);
        if (data.status === 'succeeded') {
          clearInterval(pollingRef.current);
          updateScene(scene.id, {
            videoUrl: data.videoUrl,
            status: 'complete',
            isGenerating: false,
            generationStep: null,
          });
          setGenerating(false);
          setPollProgress(null);
        } else if (data.status === 'failed' || data.status === 'canceled') {
          clearInterval(pollingRef.current);
          setGenerating(false);
          setSceneGenerating(scene.id, false, null);
          updateScene(scene.id, { status: 'error' });
          setError('Replicate thất bại: ' + (data.status));
          setPollProgress(null);
        }
      } catch (e) {
        console.error('Poll error:', e);
      }
    }, 3000);
  };

  const generateScene = async () => {
    if (!scene.script && !scene.videoPrompt) return;
    setGenerating(true);
    setError(null);
    setPollProgress(null);
    setSceneGenerating(scene.id, true, 'Đang Chuẩn Bị...');

    try {
      const character = characters.find(
        (c) => c.id === (scene.characterId || selectedCharacterId),
      );
      const characterModifiers = character?.promptModifiers || '';

      // 1. Tạo lồng tiếng
      setStep('Đang Tạo Lồng Tiếng');
      setSceneGenerating(scene.id, true, 'Đang Tạo Lồng Tiếng...');
      const audioRes = await fetch('/api/scenes/generate-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneId: typeof scene.id === 'number' ? scene.id : null,
          script: scene.script,
          voice: selectedVoice || 'alloy',
        }),
      });

      let audioUrl = null;
      let subtitles = [];
      if (audioRes.ok) {
        const audioData = await audioRes.json();
        audioUrl = audioData.audioUrl;
        subtitles = audioData.subtitles || [];
        updateScene(scene.id, { audioUrl, subtitles });
      }

      // 2. Tạo video
      setStep('Đang Tạo Video');
      setSceneGenerating(scene.id, true, 'Đang Tạo Video...');
      const videoRes = await fetch('/api/scenes/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneId: typeof scene.id === 'number' ? scene.id : null,
          videoPrompt: scene.videoPrompt || scene.script,
          characterModifiers,
          aspectRatio: '16:9',
          duration: scene.duration,
        }),
      });

      if (videoRes.ok) {
        const vData = await videoRes.json();
        if (vData.predictionId) {
          // Replicate async - start polling
          setStep('Replicate đang xử lý...');
          setSceneGenerating(scene.id, true, 'Replicate: starting...');
          pollReplicateUntilDone(
            vData.predictionId,
            typeof scene.id === 'number' ? String(scene.id) : null
          );
          // Don't call setGenerating(false) here - polling will handle it
          return;
        } else if (vData.videoUrl) {
          updateScene(scene.id, {
            audioUrl,
            subtitles,
            videoUrl: vData.videoUrl,
            status: 'complete',
            isGenerating: false,
            generationStep: null,
          });
        }
      } else {
        updateScene(scene.id, {
          audioUrl,
          subtitles,
          status: audioUrl ? 'complete' : 'error',
          isGenerating: false,
          generationStep: null,
        });
      }
    } catch (err) {
      console.error(err);
      setError(err.message);
      setSceneGenerating(scene.id, false, null);
      updateScene(scene.id, { status: 'error' });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {error && (
        <div style={{ fontSize: 10, color: '#EF4444', padding: '4px 8px', background: 'rgba(239,68,68,0.1)', borderRadius: 6 }}>
          {error}
        </div>
      )}
      {pollProgress && (
        <div style={{ fontSize: 10, color: '#8B5CF6', padding: '4px 8px', background: 'rgba(139,92,246,0.08)', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
          <Loader size={10} style={{ animation: 'spin-slow 1s linear infinite' }} />
          Replicate: {pollProgress}...
        </div>
      )}
      <div style={{ display: 'flex', gap: 6 }}>
        <button
          onClick={generateScene}
          disabled={generating || scene.isGenerating}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            padding: '8px 12px',
            borderRadius: 8,
            background: generating ? 'rgba(139,92,246,0.2)' : 'rgba(139,92,246,0.12)',
            border: `1px solid ${generating ? 'rgba(139,92,246,0.4)' : 'rgba(139,92,246,0.25)'}`,
            cursor: generating ? 'wait' : 'pointer',
            color: '#8B5CF6',
            fontSize: 11,
            fontWeight: 600,
            transition: 'all 0.15s',
          }}
        >
          {generating ? (
            <><Loader size={12} style={{ animation: 'spin-slow 1s linear infinite' }} /> {step || 'Đang Tạo...'}</>
          ) : scene.status === 'complete' ? (
            <><RefreshCw size={12} /> Tạo Lại</>
          ) : (
            <><Sparkles size={12} /> Tạo Cảnh</>
          )}
        </button>
      </div>
    </div>
  );
}

function SceneDetailPanel({ scene }) {
  const { updateScene } = useEditorStore();

  if (!scene)
    return (
      <div style={{ padding: 24, textAlign: "center", color: "#4B4B5E" }}>
        <Video
          size={32}
          style={{ margin: "0 auto 8px", display: "block", opacity: 0.3 }}
        />
        <div style={{ fontSize: 12 }}>Chọn cảnh để chỉnh sửa</div>
      </div>
    );

  return (
    <div
      style={{
        padding: "12px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 2,
        }}
      >
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: "#8B5CF6",
            background: "rgba(139,92,246,0.12)",
            padding: "2px 8px",
            borderRadius: 5,
          }}
        >
          Cảnh {scene.sceneNumber}
        </div>
        <span
          style={{
            fontSize: 11,
            color: scene.status === "complete" ? "#10B981" : "#8B8B9E",
            fontWeight: 500,
          }}
        >
          {scene.status}
        </span>
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <label
            style={{
              fontSize: 10,
              color: "#8B8B9E",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Kịch Bản / Lời Thoại
          </label>
          <span style={{ fontSize: 9, color: "#6B6B7E", fontWeight: 400 }}>(AI dịch giọng đọc lồng tiếng 🎤)</span>
        </div>
        <textarea
          value={scene.script}
          onChange={(e) => updateScene(scene.id, { script: e.target.value })}
          rows={3}
          style={{
            width: "100%",
            padding: "8px 10px",
            borderRadius: 8,
            fontSize: 12,
            background: "#0B0B0F",
            border: "1px solid rgba(255,255,255,0.07)",
            color: "#F1F1F3",
            outline: "none",
            resize: "none",
            fontFamily: "inherit",
            lineHeight: 1.6,
          }}
          onFocus={(e) => (e.target.style.borderColor = "rgba(139,92,246,0.4)")}
          onBlur={(e) =>
            (e.target.style.borderColor = "rgba(255,255,255,0.07)")
          }
        />
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <label
            style={{
              fontSize: 10,
              color: "#8B8B9E",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Prompt Tạo Video
          </label>
          <span style={{ fontSize: 9, color: "#8B5CF6", opacity: 0.9, fontWeight: 500 }}>(Mô tả bối cảnh để AI vẽ thành clip 🎬)</span>
        </div>
        <textarea
          value={scene.videoPrompt}
          onChange={(e) =>
            updateScene(scene.id, { videoPrompt: e.target.value })
          }
          rows={3}
          style={{
            width: "100%",
            padding: "8px 10px",
            borderRadius: 8,
            fontSize: 12,
            background: "rgba(139,92,246,0.04)",
            border: "1px solid rgba(139,92,246,0.12)",
            color: "#F1F1F3",
            outline: "none",
            resize: "none",
            fontFamily: "inherit",
            lineHeight: 1.6,
          }}
          onFocus={(e) => (e.target.style.borderColor = "rgba(139,92,246,0.4)")}
          onBlur={(e) => (e.target.style.borderColor = "rgba(139,92,246,0.12)")}
        />
      </div>

      <SceneGenerateButton scene={scene} />
    </div>
  );
}

export default function CenterCanvas() {
  const {
    scenes,
    selectedSceneId,
    setSelectedScene,
    aspectRatio,
    isPlaying,
    setIsPlaying,
    currentPlaybackTime,
    setCurrentPlaybackTime,
  } = useEditorStore();
  const selectedScene =
    scenes.find((s) => s.id === selectedSceneId) || scenes[0];
  const totalDuration = scenes.reduce((a, s) => a + s.duration, 0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentPlaybackTime((t) => {
          if (t >= totalDuration) {
            setIsPlaying(false);
            return 0;
          }
          return t + 0.1;
        });
      }, 100);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isPlaying, totalDuration]);

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#0B0B0F",
      }}
    >
      {/* Preview Area */}
      <div
        style={{
          flex: 1,
          display: "flex",
          gap: 0,
          overflow: "hidden",
          minHeight: 0,
        }}
      >
        {/* Main Preview */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
            gap: 16,
            overflow: "auto",
            background:
              "radial-gradient(ellipse at center, rgba(139,92,246,0.04) 0%, transparent 70%)",
          }}
        >
          <VideoPreviewPane scene={selectedScene} aspectRatio={aspectRatio} />
        </div>

        {/* Scene List Sidebar */}
        <div
          style={{
            width: 180,
            borderLeft: "1px solid rgba(255,255,255,0.05)",
            overflowY: "auto",
            background: "#0D0D13",
          }}
        >
          <div
            style={{
              padding: "10px 12px",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
              fontSize: 10,
              fontWeight: 600,
              color: "#8B8B9E",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            Cảnh ({scenes.length})
          </div>
          {scenes.map((scene) => {
            const isActive = selectedSceneId === scene.id;
            return (
              <div
                key={scene.id}
                onClick={() => setSelectedScene(scene.id)}
                style={{
                  padding: "8px 10px",
                  cursor: "pointer",
                  background: isActive ? "rgba(139,92,246,0.1)" : "transparent",
                  borderLeft: `2px solid ${isActive ? "#8B5CF6" : "transparent"}`,
                  borderBottom: "1px solid rgba(255,255,255,0.03)",
                  transition: "all 0.1s",
                }}
              >
                {/* Scene thumbnail */}
                <div
                  style={{
                    width: "100%",
                    aspectRatio: "16/9",
                    background: scene.videoUrl
                      ? `url(${scene.videoUrl}) center/cover`
                      : scene.isGenerating
                        ? "rgba(139,92,246,0.08)"
                        : "rgba(255,255,255,0.03)",
                    borderRadius: 6,
                    border: `1px solid ${isActive ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.05)"}`,
                    marginBottom: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    color: "#4B4B5E",
                    overflow: "hidden",
                  }}
                >
                  {scene.isGenerating ? (
                    <Loader
                      size={14}
                      color="#8B5CF6"
                      style={{ animation: "spin-slow 1s linear infinite" }}
                    />
                  ) : scene.status === "complete" ? (
                    <CheckCircle2 size={14} color="#10B981" />
                  ) : (
                    <span>{scene.sceneNumber}</span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: 10,
                    color: isActive ? "#F1F1F3" : "#8B8B9E",
                    fontWeight: 500,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {scene.script?.substring(0, 28) ||
                    `Cảnh ${scene.sceneNumber}`}
                  ...
                </div>
                <div
                  style={{
                    fontSize: 9,
                    color: "#4B4B5E",
                    marginTop: 2,
                    display: "flex",
                    gap: 4,
                  }}
                >
                  <span>{scene.duration}s</span>
                  {scene.audioUrl && (
                    <span style={{ color: "#10B981" }}>🎤</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scene Detail Panel */}
      <div
        style={{
          borderTop: "1px solid rgba(255,255,255,0.05)",
          background: "#0D0D13",
          maxHeight: 200,
          overflowY: "auto",
        }}
      >
        <SceneDetailPanel scene={selectedScene} />
      </div>

      {/* Transport Controls */}
      <TransportControls
        currentTime={currentPlaybackTime}
        duration={totalDuration}
        onSeek={setCurrentPlaybackTime}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
      />
    </div>
  );
}
