"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import useEditorStore from "@/store/useEditorStore";
import AutoSave from "@/components/editor/AutoSave";
import ExportModal from "@/components/editor/ExportModal";
import {
  Sparkles,
  ChevronLeft,
  Save,
  Play,
  Pause,
  Download,
  Share2,
  Settings,
  Zap,
  BarChart3,
  CheckCircle2,
  Loader,
} from "lucide-react";

export default function EditorHeader({ projectId }) {
  const {
    projectName,
    setProjectName,
    genre,
    isPlaying,
    setIsPlaying,
    scenes,
    selectedVoice,
    outputQuality,
    burnSubtitles,
    transitionStyle,
    addToBatchQueue,
  } = useEditorStore();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const qc = useQueryClient();

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: projectName }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleBatchExport = async (settings = {}) => {
    setLaunching(true);
    try {
      const res = await fetch("/api/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          name: `${projectName} — ${settings.platform || "Export"} ${new Date().toLocaleString("vi-VN")}`,
          renderSettings: {
            voice: selectedVoice,
            quality: settings.quality || outputQuality,
            burnSubtitles,
            transitionStyle,
            fps: settings.fps || 30,
            format: settings.format || "mp4",
            aspectRatio: settings.aspectRatio || "16:9",
            platform: settings.platform || "custom",
          },
        }),
      });
      if (res.ok) {
        const { job } = await res.json();
        addToBatchQueue(String(job.id));
      }
    } finally {
      setLaunching(false);
    }
  };

  const totalDuration = scenes.reduce((a, s) => a + s.duration, 0);
  const completedScenes = scenes.filter((s) => s.status === "complete").length;

  return (
    <div
      style={{
        height: 48,
        background: "rgba(11,11,15,0.95)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        display: "flex",
        alignItems: "center",
        padding: "0 12px",
        gap: 8,
        backdropFilter: "blur(20px)",
        flexShrink: 0,
      }}
    >
      {/* Back + Logo */}
      <a
        href="/"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 5,
          textDecoration: "none",
          color: "#8B8B9E",
          padding: "4px 8px",
          borderRadius: 7,
          transition: "all 0.15s",
          border: "1px solid transparent",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "rgba(255,255,255,0.05)";
          e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.borderColor = "transparent";
        }}
      >
        <ChevronLeft size={14} />
        <div
          style={{
            width: 20,
            height: 20,
            borderRadius: 5,
            background: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Sparkles size={11} color="white" />
        </div>
      </a>

      {/* Tên dự án */}
      <input
        value={projectName}
        onChange={(e) => setProjectName(e.target.value)}
        onBlur={handleSave}
        style={{
          background: "transparent",
          border: "none",
          outline: "none",
          color: "#F1F1F3",
          fontSize: 13,
          fontWeight: 600,
          width: 190,
          cursor: "text",
          borderRadius: 5,
          padding: "3px 7px",
          transition: "background 0.15s",
        }}
        onFocus={(e) => (e.target.style.background = "rgba(255,255,255,0.05)")}
        onBlurCapture={(e) => (e.target.style.background = "transparent")}
      />

      <div
        style={{ width: 1, height: 18, background: "rgba(255,255,255,0.08)" }}
      />

      {/* Thống kê */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {[
          { label: `${scenes.length} Cảnh`, color: "#8B5CF6" },
          { label: `${totalDuration}s Tổng`, color: "#06B6D4" },
          {
            label: `${completedScenes}/${scenes.length} Sẵn`,
            color: "#10B981",
          },
        ].map(({ label, color }) => (
          <span
            key={label}
            style={{ fontSize: 11, color: "#8B8B9E", whiteSpace: "nowrap" }}
          >
            <span style={{ color, fontWeight: 600 }}>
              {label.split(" ")[0]}
            </span>
            {" " + label.split(" ").slice(1).join(" ")}
          </span>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      <AutoSave projectId={projectId} />

      {/* Điều khiển */}
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          style={{
            width: 30,
            height: 30,
            borderRadius: 7,
            background: isPlaying
              ? "rgba(16,185,129,0.15)"
              : "rgba(255,255,255,0.06)",
            border: `1px solid ${isPlaying ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.08)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "all 0.15s",
          }}
        >
          {isPlaying ? (
            <Pause size={12} color="#10B981" />
          ) : (
            <Play size={12} color="#8B8B9E" />
          )}
        </button>

        <button
          onClick={handleSave}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "5px 10px",
            borderRadius: 7,
            background: saved
              ? "rgba(16,185,129,0.12)"
              : "rgba(255,255,255,0.05)",
            border: `1px solid ${saved ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.08)"}`,
            cursor: "pointer",
            color: saved ? "#10B981" : "#8B8B9E",
            fontSize: 11,
            fontWeight: 500,
            transition: "all 0.2s",
          }}
        >
          {saving ? (
            <Loader
              size={11}
              style={{ animation: "spin-slow 1s linear infinite" }}
            />
          ) : saved ? (
            <CheckCircle2 size={11} />
          ) : (
            <Save size={11} />
          )}
          {saved ? "Đã Lưu!" : "Lưu"}
        </button>

        <button
          onClick={() => setShowExportModal(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "5px 12px",
            borderRadius: 7,
            background: "linear-gradient(135deg, #8B5CF6, #7C3AED)",
            border: "none",
            cursor: "pointer",
            color: "white",
            fontSize: 11,
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(139,92,246,0.4)",
            transition: "all 0.15s",
          }}
        >
          <Download size={11} />
          Xuất Video
        </button>

        <a
          href="/batch"
          style={{
            width: 30,
            height: 30,
            borderRadius: 7,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textDecoration: "none",
            transition: "all 0.15s",
          }}
          title="Hàng Đợi Render"
        >
          <BarChart3 size={13} color="#8B8B9E" />
        </a>
      </div>
      {showExportModal && (
        <ExportModal
          onClose={() => setShowExportModal(false)}
          projectId={projectId}
          projectName={projectName}
          onExport={handleBatchExport}
        />
      )}
    </div>
  );
}
