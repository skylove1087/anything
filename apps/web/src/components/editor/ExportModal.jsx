"use client";
import { useState } from "react";
import { motion } from "motion/react";
import { X, Download, Zap, CheckCircle2, Loader } from "lucide-react";

const PLATFORMS = [
  {
    id: "tiktok",
    name: "TikTok / Reels",
    icon: "📱",
    ratio: "9:16",
    resolution: "1080x1920",
    quality: "1080p",
    format: "mp4",
    fps: 30,
    desc: "Dọc · 1080×1920 · 30fps",
    color: "#EC4899",
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: "▶️",
    ratio: "16:9",
    resolution: "1920x1080",
    quality: "1080p",
    format: "mp4",
    fps: 30,
    desc: "Ngang · 1920×1080 · 30fps",
    color: "#EF4444",
  },
  {
    id: "youtube_4k",
    name: "YouTube 4K",
    icon: "🎬",
    ratio: "16:9",
    resolution: "3840x2160",
    quality: "4K",
    format: "mp4",
    fps: 60,
    desc: "Ngang · 3840×2160 · 60fps",
    color: "#F59E0B",
  },
  {
    id: "instagram",
    name: "Instagram Post",
    icon: "📸",
    ratio: "1:1",
    resolution: "1080x1080",
    quality: "1080p",
    format: "mp4",
    fps: 30,
    desc: "Vuông · 1080×1080 · 30fps",
    color: "#8B5CF6",
  },
  {
    id: "twitter",
    name: "Twitter / X",
    icon: "𕚓",
    ratio: "16:9",
    resolution: "1280x720",
    quality: "720p",
    format: "mp4",
    fps: 30,
    desc: "Ngang · 1280×720 · 30fps",
    color: "#06B6D4",
  },
  {
    id: "custom",
    name: "Tuỳ Chỉnh",
    icon: "⚙️",
    ratio: null,
    resolution: null,
    quality: "1080p",
    format: "mp4",
    fps: 30,
    desc: "Cài đặt thủ công",
    color: "#8B8B9E",
  },
];

export default function ExportModal({ onClose, projectId, projectName, onExport }) {
  const [selected, setSelected] = useState("tiktok");
  const [exporting, setExporting] = useState(false);
  const [done, setDone] = useState(false);

  const platform = PLATFORMS.find((p) => p.id === selected);

  const handleExport = async () => {
    setExporting(true);
    try {
      await onExport({
        platform: platform.id,
        quality: platform.quality,
        format: platform.format,
        fps: platform.fps,
        aspectRatio: platform.ratio,
      });
      setDone(true);
      setTimeout(() => {
        onClose();
        if (typeof window !== "undefined") window.location.href = "/batch";
      }, 1500);
    } catch (e) {
      console.error(e);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        style={{
          background: "#13131A",
          border: "1px solid rgba(139,92,246,0.25)",
          borderRadius: 20,
          padding: 24,
          width: "100%",
          maxWidth: 520,
          boxShadow: "0 32px 64px rgba(0,0,0,0.5)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Download size={16} color="#8B5CF6" />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#F1F1F3" }}>Xuất Video</div>
              <div style={{ fontSize: 11, color: "#8B8B9E" }}>{projectName}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#8B8B9E", padding: 4, borderRadius: 6 }}>
            <X size={16} />
          </button>
        </div>

        {/* Platform Grid */}
        <div style={{ fontSize: 10, color: "#8B8B9E", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>Nền tảng</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 20 }}>
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelected(p.id)}
              style={{
                padding: "10px 8px",
                borderRadius: 10,
                cursor: "pointer",
                textAlign: "left",
                background: selected === p.id ? `${p.color}15` : "rgba(255,255,255,0.03)",
                border: `1px solid ${selected === p.id ? `${p.color}50` : "rgba(255,255,255,0.06)"}`,
                transition: "all 0.15s",
              }}
            >
              <div style={{ fontSize: 20, marginBottom: 4 }}>{p.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: selected === p.id ? p.color : "#F1F1F3" }}>{p.name}</div>
              <div style={{ fontSize: 9, color: "#8B8B9E", marginTop: 2 }}>{p.desc}</div>
            </button>
          ))}
        </div>

        {/* Selected details */}
        {platform && (
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 10, padding: "10px 14px", marginBottom: 18, display: "flex", gap: 16 }}>
            {[
              { label: "Tỉ lệ", val: platform.ratio || "Tùy chỉnh" },
              { label: "Chất lượng", val: platform.quality },
              { label: "Định dạng", val: platform.format.toUpperCase() },
              { label: "FPS", val: platform.fps },
            ].map(({ label, val }) => (
              <div key={label}>
                <div style={{ fontSize: 9, color: "#8B8B9E", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#F1F1F3", marginTop: 2 }}>{val}</div>
              </div>
            ))}
          </div>
        )}

        {/* Buttons */}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={onClose}
            style={{ flex: 1, padding: "10px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 9, cursor: "pointer", color: "#8B8B9E", fontSize: 13, fontWeight: 500 }}
          >
            Hủy
          </button>
          <button
            onClick={handleExport}
            disabled={exporting || done}
            style={{
              flex: 2,
              padding: "10px",
              background: done ? "linear-gradient(135deg,#059669,#047857)" : "linear-gradient(135deg,#8B5CF6,#7C3AED)",
              border: "none",
              borderRadius: 9,
              cursor: exporting ? "wait" : "pointer",
              color: "white",
              fontSize: 13,
              fontWeight: 700,
              boxShadow: "0 6px 20px rgba(139,92,246,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
            }}
          >
            {done ? <><CheckCircle2 size={14} /> Đã thêm vào hàng đợi!</> :
             exporting ? <><Loader size={14} style={{ animation: "spin-slow 1s linear infinite" }} /> Đang xử lý...</> :
             <><Zap size={14} fill="white" /> Xuất Ngay</>}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
