"use client";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import useUser from "@/utils/useUser";
import {
  Film,
  Plus,
  Sparkles,
  Zap,
  Play,
  Clock,
  Layers,
  ChevronRight,
  Star,
  TrendingUp,
  Users,
  BarChart3,
  Video,
  Mic,
  Subtitles,
  Wand2,
  Settings,
  ExternalLink,
  Trash2,
  MoreHorizontal,
  Circle,
  CheckCircle2,
  AlertCircle,
  Palette,
  LogOut,
  LogIn,
  User,
} from "lucide-react";

const GENRE_LABELS = {
  short_form: "TikTok / Reels",
  explainer: "Giải Thích",
  cinematic: "Điện Ảnh",
  sales_promo: "Quảng Cáo",
};

const GENRE_COLORS = {
  short_form: "#8B5CF6",
  explainer: "#06B6D4",
  cinematic: "#EC4899",
  sales_promo: "#F59E0B",
};

const STATUS_CONFIG = {
  draft: { label: "Bản Nháp", color: "#8B8B9E", icon: Circle },
  rendering: { label: "Đang Render", color: "#8B5CF6", icon: Zap },
  complete: { label: "Hoàn Thành", color: "#10B981", icon: CheckCircle2 },
  error: { label: "Lỗi", color: "#EF4444", icon: AlertCircle },
};

function StatCard({ icon: Icon, label, value, color, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: "rgba(22,22,31,0.75)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: 12,
        padding: "14px 16px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        backdropFilter: "blur(16px)",
      }}
    >
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: `${color}18`,
          border: `1px solid ${color}30`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon size={18} color={color} />
      </div>
      <div>
        <div
          style={{
            fontSize: 20,
            fontWeight: 800,
            color: "#F1F1F3",
            lineHeight: 1.2,
          }}
        >
          {value}
        </div>
        <div style={{ fontSize: 11, color: "#8B8B9E", marginTop: 1 }}>
          {label}
        </div>
      </div>
    </motion.div>
  );
}

function ProjectCard({ project, onDelete, delay = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const genreColor = GENRE_COLORS[project.genre] || "#8B5CF6";
  const StatusIcon = STATUS_CONFIG[project.status]?.icon || Circle;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: "rgba(22,22,31,0.8)",
        border: "1px solid rgba(139,92,246,0.12)",
        borderRadius: 16,
        overflow: "hidden",
        cursor: "pointer",
        transition: "all 0.2s ease",
        position: "relative",
      }}
      whileHover={{
        y: -3,
        boxShadow:
          "0 16px 48px rgba(139,92,246,0.18), 0 0 0 1px rgba(139,92,246,0.22)",
      }}
    >
      {/* Thumbnail */}
      <div
        style={{
          height: 130,
          background: `linear-gradient(135deg, ${genreColor}20 0%, #0B0B0F 100%)`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `radial-gradient(circle at 30% 50%, ${genreColor}28 0%, transparent 60%)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 10,
            left: 10,
            background: `${genreColor}20`,
            border: `1px solid ${genreColor}40`,
            borderRadius: 6,
            padding: "3px 8px",
            fontSize: 10,
            fontWeight: 600,
            color: genreColor,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
          }}
        >
          {GENRE_LABELS[project.genre] || project.genre}
        </div>
        <div
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            display: "flex",
            gap: 5,
          }}
        >
          <a
            href={`/editor/${project.id}`}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 30,
              height: 30,
              borderRadius: 7,
              background: "rgba(139,92,246,0.9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textDecoration: "none",
            }}
          >
            <Play size={12} color="white" fill="white" />
          </a>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setMenuOpen(!menuOpen);
            }}
            style={{
              width: 30,
              height: 30,
              borderRadius: 7,
              background: "rgba(255,255,255,0.08)",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MoreHorizontal size={14} color="#8B8B9E" />
          </button>
        </div>
        {menuOpen && (
          <div
            style={{
              position: "absolute",
              top: 46,
              right: 10,
              background: "#1A1A24",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 8,
              overflow: "hidden",
              zIndex: 10,
              minWidth: 130,
            }}
          >
            <button
              onClick={(e) => {
                e.preventDefault();
                onDelete(project.id);
                setMenuOpen(false);
              }}
              style={{
                width: "100%",
                padding: "9px 12px",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#EF4444",
                display: "flex",
                alignItems: "center",
                gap: 7,
                fontSize: 12,
              }}
            >
              <Trash2 size={13} /> Xóa dự án
            </button>
          </div>
        )}
        <div
          style={{
            position: "absolute",
            bottom: 10,
            right: 10,
            width: project.aspect_ratio === "9:16" ? 20 : 32,
            height: project.aspect_ratio === "9:16" ? 32 : 20,
            border: "1.5px solid rgba(255,255,255,0.2)",
            borderRadius: 3,
          }}
        />
      </div>
      {/* Info */}
      <a
        href={`/editor/${project.id}`}
        style={{
          textDecoration: "none",
          display: "block",
          padding: "11px 13px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 6,
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: "#F1F1F3",
              lineHeight: 1.4,
            }}
          >
            {project.name}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 3,
              flexShrink: 0,
            }}
          >
            <StatusIcon
              size={11}
              color={STATUS_CONFIG[project.status]?.color}
            />
            <span
              style={{
                fontSize: 10,
                color: STATUS_CONFIG[project.status]?.color,
                fontWeight: 500,
              }}
            >
              {STATUS_CONFIG[project.status]?.label || project.status}
            </span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          {[
            { icon: Layers, val: `${project.scene_count || 0} cảnh` },
            { icon: Users, val: `${project.character_count || 0} nhân vật` },
            {
              icon: Clock,
              val: new Date(project.updated_at).toLocaleDateString("vi-VN"),
            },
          ].map(({ icon: Ic, val }, i) => (
            <div
              key={i}
              style={{ display: "flex", alignItems: "center", gap: 3 }}
            >
              <Ic size={10} color="#4B4B5E" />
              <span style={{ fontSize: 10, color: "#8B8B9E" }}>{val}</span>
            </div>
          ))}
        </div>
      </a>
    </motion.div>
  );
}

function NewProjectModal({ onClose, onCreate }) {
  const [name, setName] = useState("");
  const [genre, setGenre] = useState("short_form");
  const [ratio, setRatio] = useState("9:16");

  const genres = [
    {
      id: "short_form",
      label: "TikTok / Reels",
      desc: "Nội dung ngắn sắc bén",
      color: "#8B5CF6",
    },
    {
      id: "explainer",
      label: "Video Giải Thích",
      desc: "Giáo dục, rõ ràng",
      color: "#06B6D4",
    },
    {
      id: "cinematic",
      label: "Điện Ảnh",
      desc: "Kể chuyện kịch tính",
      color: "#EC4899",
    },
    {
      id: "sales_promo",
      label: "Quảng Cáo",
      desc: "Tỷ lệ chuyển đổi cao",
      color: "#F59E0B",
    },
  ];

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: "rgba(0,0,0,0.72)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.93, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        style={{
          background: "#13131A",
          border: "1px solid rgba(139,92,246,0.25)",
          borderRadius: 20,
          padding: 22,
          width: "100%",
          maxWidth: 460,
          boxShadow: "0 32px 64px rgba(0,0,0,0.5)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 18,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 9,
              background: "rgba(139,92,246,0.15)",
              border: "1px solid rgba(139,92,246,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Sparkles size={16} color="#8B5CF6" />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#F1F1F3" }}>
              Tạo Dự Án Mới
            </div>
            <div style={{ fontSize: 11, color: "#8B8B9E" }}>
              Thiết lập không gian tạo video AI
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label
            style={{
              fontSize: 10,
              color: "#8B8B9E",
              fontWeight: 600,
              display: "block",
              marginBottom: 6,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Tên Dự Án
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Video AI của tôi..."
            style={{
              width: "100%",
              padding: "9px 11px",
              background: "#0B0B0F",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 9,
              color: "#F1F1F3",
              fontSize: 13,
              outline: "none",
              transition: "border-color 0.2s",
            }}
            onFocus={(e) =>
              (e.target.style.borderColor = "rgba(139,92,246,0.5)")
            }
            onBlur={(e) =>
              (e.target.style.borderColor = "rgba(255,255,255,0.08)")
            }
          />
        </div>

        <div style={{ marginBottom: 14 }}>
          <label
            style={{
              fontSize: 10,
              color: "#8B8B9E",
              fontWeight: 600,
              display: "block",
              marginBottom: 6,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Thể Loại Nội Dung
          </label>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}
          >
            {genres.map((g) => (
              <button
                key={g.id}
                onClick={() => setGenre(g.id)}
                style={{
                  padding: "8px 10px",
                  borderRadius: 8,
                  cursor: "pointer",
                  textAlign: "left",
                  background:
                    genre === g.id ? `${g.color}15` : "rgba(255,255,255,0.03)",
                  border: `1px solid ${genre === g.id ? `${g.color}40` : "rgba(255,255,255,0.06)"}`,
                  transition: "all 0.15s",
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: genre === g.id ? g.color : "#F1F1F3",
                  }}
                >
                  {g.label}
                </div>
                <div style={{ fontSize: 10, color: "#8B8B9E", marginTop: 2 }}>
                  {g.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label
            style={{
              fontSize: 10,
              color: "#8B8B9E",
              fontWeight: 600,
              display: "block",
              marginBottom: 6,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Tỉ Lệ Khung Hình
          </label>
          <div style={{ display: "flex", gap: 6 }}>
            {[
              ["9:16", "Dọc (TikTok)"],
              ["16:9", "Ngang (YouTube)"],
              ["1:1", "Vuông"],
            ].map(([r, l]) => (
              <button
                key={r}
                onClick={() => setRatio(r)}
                style={{
                  flex: 1,
                  padding: "8px 6px",
                  borderRadius: 8,
                  cursor: "pointer",
                  background:
                    ratio === r
                      ? "rgba(139,92,246,0.15)"
                      : "rgba(255,255,255,0.03)",
                  border: `1px solid ${ratio === r ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.06)"}`,
                  color: ratio === r ? "#8B5CF6" : "#8B8B9E",
                  fontSize: 11,
                  fontWeight: 600,
                  transition: "all 0.15s",
                }}
              >
                <div>{r}</div>
                <div style={{ fontSize: 9, fontWeight: 400, marginTop: 1 }}>
                  {l}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: "10px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 9,
              cursor: "pointer",
              color: "#8B8B9E",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            Hủy
          </button>
          <button
            onClick={() =>
              onCreate({ name: name || "Dự Án Mới", genre, aspectRatio: ratio })
            }
            style={{
              flex: 2,
              padding: "10px",
              background: "linear-gradient(135deg, #8B5CF6, #7C3AED)",
              border: "none",
              borderRadius: 9,
              cursor: "pointer",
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
            <Sparkles size={14} /> Tạo Dự Án
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function HomePage() {
  const [showNewModal, setShowNewModal] = useState(false);
  const qc = useQueryClient();
  const { data: user } = useUser();

  const { data, isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const res = await fetch("/api/projects");
      if (!res.ok) throw new Error("Lỗi tải dữ liệu");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (projectData) => {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(projectData),
      });
      if (!res.ok) throw new Error("Tạo thất bại");
      return res.json();
    },
    onSuccess: (data) => {
      qc.invalidateQueries(["projects"]);
      setShowNewModal(false);
      if (typeof window !== "undefined")
        window.location.href = `/editor/${data.project.id}`;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await fetch(`/api/projects/${id}`, { method: "DELETE" });
    },
    onSuccess: () => qc.invalidateQueries(["projects"]),
  });

  const projects = data?.projects || [];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0B0B0F",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Nền ambient */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          overflow: "hidden",
          zIndex: 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "url(https://raw.createusercontent.com/b44a3099-24a5-4e0a-ab32-b3ad667d64de/)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: 0.1,
          }}
        />
        <div
          style={{
            position: "absolute",
            top: -150,
            left: "20%",
            width: 500,
            height: 500,
            background:
              "radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 70%)",
            borderRadius: "50%",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -80,
            right: "10%",
            width: 350,
            height: 350,
            background:
              "radial-gradient(circle, rgba(16,185,129,0.04) 0%, transparent 70%)",
            borderRadius: "50%",
          }}
        />
      </div>

      {/* Header */}
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "rgba(11,11,15,0.88)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          padding: "0 24px",
        }}
      >
        <div
          style={{
            maxWidth: 1320,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 50,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 16px rgba(139,92,246,0.4)",
              }}
            >
              <Sparkles size={14} color="white" />
            </div>
            <span
              style={{
                fontSize: 15,
                fontWeight: 800,
                color: "#F1F1F3",
                letterSpacing: "-0.02em",
              }}
            >
              VisionAI<span style={{ color: "#8B5CF6" }}>Studio</span>
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <a
              href="/batch"
              style={{
                padding: "6px 12px",
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 7,
                textDecoration: "none",
                color: "#8B8B9E",
                fontSize: 12,
                fontWeight: 500,
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <BarChart3 size={13} /> Hàng Đợi
            </a>
            <a
              href="/brand-kit"
              style={{
                padding: "6px 12px",
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 7,
                textDecoration: "none",
                color: "#8B8B9E",
                fontSize: 12,
                fontWeight: 500,
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <Palette size={13} /> Brand Kit
            </a>
            {user ? (
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "4px 10px 4px 4px",
                    background: "rgba(139,92,246,0.1)",
                    border: "1px solid rgba(139,92,246,0.2)",
                    borderRadius: 20,
                  }}
                >
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, #8B5CF6, #7C3AED)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "white",
                    }}
                  >
                    {user.name
                      ? user.name[0].toUpperCase()
                      : user.email?.[0]?.toUpperCase() || "U"}
                  </div>
                  <span
                    style={{ fontSize: 11, color: "#C4B5FD", fontWeight: 600 }}
                  >
                    {user.name || user.email?.split("@")[0]}
                  </span>
                </div>
                <a
                  href="/account/logout"
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 7,
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textDecoration: "none",
                  }}
                  title="Đăng xuất"
                >
                  <LogOut size={13} color="#8B8B9E" />
                </a>
              </div>
            ) : (
              <a
                href="/account/signin"
                style={{
                  padding: "6px 13px",
                  background: "rgba(139,92,246,0.12)",
                  border: "1px solid rgba(139,92,246,0.3)",
                  borderRadius: 7,
                  textDecoration: "none",
                  color: "#8B5CF6",
                  fontSize: 12,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <LogIn size={13} /> Đăng nhập
              </a>
            )}
            <button
              onClick={() => setShowNewModal(true)}
              style={{
                padding: "6px 14px",
                background: "linear-gradient(135deg, #8B5CF6, #7C3AED)",
                border: "none",
                borderRadius: 7,
                cursor: "pointer",
                color: "white",
                fontSize: 12,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: 5,
                boxShadow: "0 4px 14px rgba(139,92,246,0.4)",
              }}
            >
              <Plus size={13} /> Dự Án Mới
            </button>
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: 1320,
          margin: "0 auto",
          padding: "28px 24px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          style={{ marginBottom: 24 }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              marginBottom: 10,
              background: "rgba(139,92,246,0.12)",
              border: "1px solid rgba(139,92,246,0.25)",
              borderRadius: 20,
              padding: "3px 10px",
            }}
          >
            <Zap size={11} color="#8B5CF6" fill="#8B5CF6" />
            <span style={{ fontSize: 11, color: "#8B5CF6", fontWeight: 600 }}>
              Nền Tảng Tạo Video Bằng AI
            </span>
          </div>
          <h1
            style={{
              fontSize: "clamp(24px, 3vw, 38px)",
              fontWeight: 800,
              lineHeight: 1.2,
              color: "#F1F1F3",
              letterSpacing: "-0.03em",
              marginBottom: 8,
            }}
          >
            Studio AI Tạo Video Hàng Loạt
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, #8B5CF6, #06B6D4)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Dành Cho Nhà Sáng Tạo & Đội Nhóm
            </span>
          </h1>
          <p
            style={{
              fontSize: 13,
              color: "#8B8B9E",
              maxWidth: 500,
              lineHeight: 1.6,
            }}
          >
            Tạo toàn bộ series video với AI viết kịch bản, nhân vật nhất quán,
            chỉnh sửa timeline thời gian thực và render hàng loạt.
          </p>
        </motion.div>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 12,
            marginBottom: 22,
          }}
        >
          <StatCard
            icon={Film}
            label="Tổng Dự Án"
            value={projects.length}
            color="#8B5CF6"
            delay={0.08}
          />
          <StatCard
            icon={Layers}
            label="Tổng Cảnh Quay"
            value={projects.reduce(
              (a, p) => a + (parseInt(p.scene_count) || 0),
              0,
            )}
            color="#06B6D4"
            delay={0.12}
          />
          <StatCard
            icon={TrendingUp}
            label="Video Đã Render"
            value={projects.filter((p) => p.status === "complete").length}
            color="#10B981"
            delay={0.16}
          />
          <StatCard
            icon={Zap}
            label="Lần Tạo AI"
            value="∞"
            color="#F59E0B"
            delay={0.2}
          />
        </div>

        {/* Feature bar */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          style={{
            background:
              "linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(11,11,15,0) 100%)",
            border: "1px solid rgba(139,92,246,0.12)",
            borderRadius: 12,
            padding: "12px 18px",
            display: "flex",
            flexWrap: "wrap",
            gap: 18,
            marginBottom: 24,
            alignItems: "center",
          }}
        >
          {[
            {
              icon: Wand2,
              label: "Viết Kịch Bản AI",
              desc: "GPT-4o tạo cảnh",
              color: "#8B5CF6",
            },
            {
              icon: Users,
              label: "Nhân Vật Nhất Quán",
              desc: "Đồng bộ qua các cảnh",
              color: "#EC4899",
            },
            {
              icon: Video,
              label: "Tạo Video AI",
              desc: "Runway / Replicate",
              color: "#06B6D4",
            },
            {
              icon: Mic,
              label: "Lồng Tiếng AI",
              desc: "ElevenLabs / OpenAI TTS",
              color: "#10B981",
            },
            {
              icon: Subtitles,
              label: "Phụ Đề Tự Động",
              desc: "Whisper transcription",
              color: "#F59E0B",
            },
            {
              icon: Zap,
              label: "Render Hàng Loạt",
              desc: "Pipeline FFmpeg",
              color: "#8B5CF6",
            },
          ].map(({ icon: Ic, label, desc, color }) => (
            <div
              key={label}
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 7,
                  background: `${color}14`,
                  border: `1px solid ${color}22`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Ic size={13} color={color} />
              </div>
              <div>
                <div
                  style={{ fontSize: 11, fontWeight: 600, color: "#F1F1F3" }}
                >
                  {label}
                </div>
                <div style={{ fontSize: 10, color: "#8B8B9E" }}>{desc}</div>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Projects */}
        <div
          style={{
            marginBottom: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 700, color: "#F1F1F3" }}>
            Dự Án Của Bạn
            <span
              style={{
                marginLeft: 8,
                fontSize: 11,
                fontWeight: 500,
                color: "#8B8B9E",
                background: "rgba(255,255,255,0.05)",
                padding: "2px 8px",
                borderRadius: 20,
                verticalAlign: "middle",
              }}
            >
              {projects.length}
            </span>
          </div>
          <button
            onClick={() => setShowNewModal(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "5px 12px",
              background: "rgba(139,92,246,0.1)",
              border: "1px solid rgba(139,92,246,0.22)",
              borderRadius: 7,
              cursor: "pointer",
              color: "#8B5CF6",
              fontSize: 12,
              fontWeight: 500,
            }}
          >
            <Plus size={13} /> Dự Án Mới
          </button>
        </div>

        {isLoading ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: 14,
            }}
          >
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  background: "rgba(22,22,31,0.8)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div
                  style={{ height: 130, background: "rgba(255,255,255,0.04)" }}
                />
                <div style={{ padding: 12 }}>
                  <div
                    style={{
                      height: 12,
                      borderRadius: 6,
                      background: "rgba(255,255,255,0.06)",
                      marginBottom: 6,
                    }}
                  />
                  <div
                    style={{
                      height: 10,
                      borderRadius: 6,
                      background: "rgba(255,255,255,0.04)",
                      width: "60%",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              textAlign: "center",
              padding: "56px 24px",
              background: "rgba(22,22,31,0.5)",
              border: "1px dashed rgba(139,92,246,0.18)",
              borderRadius: 18,
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 14,
                margin: "0 auto 16px",
                background: "rgba(139,92,246,0.1)",
                border: "1px solid rgba(139,92,246,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Sparkles size={26} color="#8B5CF6" />
            </div>
            <div
              style={{
                fontSize: 17,
                fontWeight: 700,
                color: "#F1F1F3",
                marginBottom: 6,
              }}
            >
              Bắt Đầu Tạo
            </div>
            <div
              style={{
                fontSize: 12,
                color: "#8B8B9E",
                maxWidth: 340,
                margin: "0 auto 18px",
                lineHeight: 1.6,
              }}
            >
              Tạo dự án video AI đầu tiên và trải nghiệm tương lai của sáng tạo
              nội dung.
            </div>
            <button
              onClick={() => setShowNewModal(true)}
              style={{
                padding: "9px 22px",
                background: "linear-gradient(135deg, #8B5CF6, #7C3AED)",
                border: "none",
                borderRadius: 9,
                cursor: "pointer",
                color: "white",
                fontSize: 13,
                fontWeight: 700,
                boxShadow: "0 6px 20px rgba(139,92,246,0.4)",
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
              }}
            >
              <Plus size={15} /> Tạo Dự Án Đầu Tiên
            </button>
          </motion.div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
              gap: 14,
            }}
          >
            {projects.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                delay={i * 0.04}
                onDelete={(id) => deleteMutation.mutate(id)}
              />
            ))}
          </div>
        )}
      </div>
      {showNewModal && (
        <NewProjectModal
          onClose={() => setShowNewModal(false)}
          onCreate={(data) => createMutation.mutate(data)}
        />
      )}
    </div>
  );
}
