"use client";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import {
  Zap,
  CheckCircle2,
  AlertCircle,
  Clock,
  Film,
  Loader,
  Trash2,
  ExternalLink,
  Download,
  ChevronLeft,
  RefreshCw,
  BarChart3,
  Sparkles,
  Play,
  TrendingUp,
  Activity,
  ArrowRight,
  Plus,
  Video,
  Mic,
  Subtitles,
  Layers,
} from "lucide-react";

const STATUS_CONFIG = {
  queued: {
    label: "Đang Chờ",
    color: "#8B8B9E",
    bg: "rgba(139,139,158,0.1)",
    border: "rgba(139,139,158,0.2)",
    icon: Clock,
  },
  processing: {
    label: "Đang Xử Lý",
    color: "#8B5CF6",
    bg: "rgba(139,92,246,0.1)",
    border: "rgba(139,92,246,0.25)",
    icon: Loader,
  },
  completed: {
    label: "Hoàn Thành",
    color: "#10B981",
    bg: "rgba(16,185,129,0.1)",
    border: "rgba(16,185,129,0.25)",
    icon: CheckCircle2,
  },
  failed: {
    label: "Thất Bại",
    color: "#EF4444",
    bg: "rgba(239,68,68,0.1)",
    border: "rgba(239,68,68,0.25)",
    icon: AlertCircle,
  },
};

const STEP_ICONS = {
  Fetching: Layers,
  "Generating AI": Sparkles,
  "Processing audio": Mic,
  "Generating video": Video,
  "Generating SRT": Subtitles,
  Stitching: Film,
  Encoding: Activity,
  Uploading: ArrowRight,
  "Export Complete": CheckCircle2,
};

function getStepIcon(step) {
  if (!step) return Activity;
  for (const [key, Icon] of Object.entries(STEP_ICONS)) {
    if (step.includes(key)) return Icon;
  }
  return Activity;
}

function PipelineStep({ label, done, active }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div
        style={{
          width: 20,
          height: 20,
          borderRadius: "50%",
          flexShrink: 0,
          background: done
            ? "rgba(16,185,129,0.15)"
            : active
              ? "rgba(139,92,246,0.15)"
              : "rgba(255,255,255,0.04)",
          border: `1.5px solid ${done ? "#10B981" : active ? "#8B5CF6" : "rgba(255,255,255,0.08)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.3s",
        }}
      >
        {done ? (
          <CheckCircle2 size={10} color="#10B981" />
        ) : active ? (
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#8B5CF6",
              animation: "pulse-glow 1s ease-in-out infinite",
            }}
          />
        ) : (
          <div
            style={{
              width: 4,
              height: 4,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.15)",
            }}
          />
        )}
      </div>
      <span
        style={{
          fontSize: 11,
          color: done ? "#10B981" : active ? "#8B5CF6" : "#4B4B5E",
          fontWeight: active || done ? 600 : 400,
        }}
      >
        {label}
      </span>
    </div>
  );
}

const PIPELINE_STEPS = [
  "Khởi Tạo",
  "Tải Cảnh Quay",
  "Tạo Lồng Tiếng",
  "Tạo Video AI",
  "Xử Lý Phụ Đề",
  "Áp Dụng Chuyển Cảnh",
  "Ghép Nối Cảnh",
  "Mã Hóa Output",
  "Tải Lên CDN",
];

function BatchJobCard({ job, onDelete, onRefresh }) {
  const cfg = STATUS_CONFIG[job.status] || STATUS_CONFIG.queued;
  const StatusIcon = cfg.icon;
  const StepIcon = getStepIcon(job.current_step);
  const isActive = job.status === "queued" || job.status === "processing";
  const stepIndex = Math.floor((job.progress / 100) * PIPELINE_STEPS.length);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: "rgba(22,22,31,0.8)",
        border: `1px solid ${isActive ? "rgba(139,92,246,0.2)" : "rgba(255,255,255,0.06)"}`,
        borderRadius: 20,
        padding: 24,
        boxShadow: isActive ? "0 0 40px rgba(139,92,246,0.08)" : "none",
        transition: "box-shadow 0.3s",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 14,
          marginBottom: 20,
        }}
      >
        {/* Icon */}
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            flexShrink: 0,
            background: cfg.bg,
            border: `1px solid ${cfg.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            animation: isActive ? "pulse-glow 2s ease-in-out infinite" : "none",
          }}
        >
          <StatusIcon
            size={20}
            color={cfg.color}
            style={
              isActive && job.status === "queued"
                ? { animation: "spin-slow 1.5s linear infinite" }
                : {}
            }
          />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: 16, fontWeight: 700, color: "#F1F1F3" }}>
              {job.name || `Batch Job #${job.id}`}
            </span>
            <div
              style={{
                padding: "2px 8px",
                borderRadius: 5,
                background: cfg.bg,
                border: `1px solid ${cfg.border}`,
                fontSize: 10,
                color: cfg.color,
                fontWeight: 700,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}
            >
              {cfg.label}
            </div>
          </div>
          <div
            style={{ display: "flex", gap: 12, marginTop: 4, flexWrap: "wrap" }}
          >
            <span
              style={{
                fontSize: 12,
                color: "#8B8B9E",
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <Film size={11} /> {job.project_name}
            </span>
            <span
              style={{
                fontSize: 12,
                color: "#8B8B9E",
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <Layers size={11} /> {job.total_scenes} cảnh
            </span>
            <span
              style={{
                fontSize: 12,
                color: "#8B8B9E",
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <Clock size={11} /> {new Date(job.created_at).toLocaleString()}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          {job.status === "completed" && job.output_url && (
            <a
              href={job.output_url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: "rgba(16,185,129,0.12)",
                border: "1px solid rgba(16,185,129,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textDecoration: "none",
              }}
            >
              <Download size={14} color="#10B981" />
            </a>
          )}
          <button
            onClick={onRefresh}
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.06)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <RefreshCw size={13} color="#8B8B9E" />
          </button>
          <button
            onClick={onDelete}
            style={{
              width: 34,
              height: 34,
              borderRadius: 8,
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.15)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Trash2 size={13} color="#EF4444" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      {(isActive || job.status === "completed") && (
        <div style={{ marginBottom: 16 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 6,
            }}
          >
            <span
              style={{
                fontSize: 11,
                color: "#8B8B9E",
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <StepIcon
                size={11}
                color={cfg.color}
                style={
                  isActive ? { animation: "spin-slow 1s linear infinite" } : {}
                }
              />
              {job.current_step || "Đang xử lý..."}
            </span>
            <span style={{ fontSize: 13, fontWeight: 800, color: cfg.color }}>
              {job.progress}%
            </span>
          </div>
          <div
            style={{
              height: 6,
              borderRadius: 3,
              background: "rgba(255,255,255,0.06)",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <motion.div
              animate={{ width: `${job.progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                background:
                  job.status === "completed"
                    ? "linear-gradient(90deg, #10B981, #059669)"
                    : "linear-gradient(90deg, #8B5CF6, #06B6D4)",
                borderRadius: 3,
              }}
            />
            {isActive && (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: `${Math.max(job.progress - 20, 0)}%`,
                  width: "20%",
                  background:
                    "linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent)",
                  animation: "sweep 1.5s linear infinite",
                }}
              />
            )}
          </div>
        </div>
      )}

      {/* Pipeline Steps */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
          gap: 6,
          padding: 12,
          borderRadius: 10,
          background: "rgba(0,0,0,0.2)",
          border: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        {PIPELINE_STEPS.map((step, i) => (
          <PipelineStep
            key={step}
            label={step}
            done={i < stepIndex}
            active={i === stepIndex && isActive}
          />
        ))}
      </div>

      {/* Completion message */}
      {job.status === "completed" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            marginTop: 14,
            padding: "10px 14px",
            borderRadius: 10,
            background: "rgba(16,185,129,0.08)",
            border: "1px solid rgba(16,185,129,0.2)",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <CheckCircle2 size={16} color="#10B981" />
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: 12, color: "#10B981", fontWeight: 600 }}>
              Xuất Hoàn Thành! Video của bạn đã sẵn sàng tải xuống.
            </span>
          </div>
          {job.output_url && (
            <a
              href={job.output_url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: "6px 12px",
                borderRadius: 7,
                background: "rgba(16,185,129,0.15)",
                border: "1px solid rgba(16,185,129,0.3)",
                color: "#10B981",
                fontSize: 11,
                fontWeight: 600,
                textDecoration: "none",
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <Download size={12} /> Tải Xuống
            </a>
          )}
        </motion.div>
      )}

      {job.status === "failed" && job.error_message && (
        <div
          style={{
            marginTop: 14,
            padding: "10px 14px",
            borderRadius: 10,
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.2)",
            fontSize: 11,
            color: "#EF4444",
          }}
        >
          <AlertCircle
            size={12}
            style={{ display: "inline", marginRight: 6 }}
          />
          {job.error_message}
        </div>
      )}
    </motion.div>
  );
}

function QueueStats({ jobs }) {
  const active = jobs.filter(
    (j) => j.status === "queued" || j.status === "processing",
  ).length;
  const completed = jobs.filter((j) => j.status === "completed").length;
  const failed = jobs.filter((j) => j.status === "failed").length;
  const totalProgress =
    jobs.length > 0
      ? Math.round(jobs.reduce((a, j) => a + j.progress, 0) / jobs.length)
      : 0;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
        gap: 16,
        marginBottom: 32,
      }}
    >
      {[
        { label: "Đang Hoạt Động", val: active, color: "#8B5CF6", icon: Zap },
        {
          label: "Hoàn Thành",
          val: completed,
          color: "#10B981",
          icon: CheckCircle2,
        },
        { label: "Thất Bại", val: failed, color: "#EF4444", icon: AlertCircle },
        {
          label: "Tiến Độ TB",
          val: `${totalProgress}%`,
          color: "#06B6D4",
          icon: TrendingUp,
        },
      ].map(({ label, val, color, icon: Icon }, i) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          style={{
            padding: "16px 20px",
            borderRadius: 16,
            background: "rgba(22,22,31,0.7)",
            border: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: `${color}15`,
              border: `1px solid ${color}25`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon size={18} color={color} />
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#F1F1F3" }}>
              {val}
            </div>
            <div style={{ fontSize: 12, color: "#8B8B9E" }}>{label}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default function BatchPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState("all");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["batch-jobs"],
    queryFn: async () => {
      const res = await fetch("/api/batch");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
    refetchInterval: 4000, // Auto-refresh every 4 seconds
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await fetch(`/api/batch/${id}`, { method: "DELETE" });
    },
    onSuccess: () => qc.invalidateQueries(["batch-jobs"]),
  });

  const jobs = (data?.jobs || []).filter((j) => {
    if (filter === "all") return true;
    if (filter === "active")
      return j.status === "queued" || j.status === "processing";
    return j.status === filter;
  });

  const allJobs = data?.jobs || [];
  const hasActiveJobs = allJobs.some(
    (j) => j.status === "queued" || j.status === "processing",
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0B0B0F",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Ambient */}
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
            top: -100,
            right: "20%",
            width: 500,
            height: 500,
            background:
              "radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)",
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
          background: "rgba(11,11,15,0.9)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          padding: "0 32px",
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            height: 50,
            gap: 14,
          }}
        >
          <a
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              textDecoration: "none",
              color: "#8B8B9E",
              fontSize: 13,
            }}
          >
            <ChevronLeft size={16} />
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: 7,
                background: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Sparkles size={13} color="white" />
            </div>
          </a>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <BarChart3 size={16} color="#8B5CF6" />
            <span style={{ fontSize: 16, fontWeight: 700, color: "#F1F1F3" }}>
              Hàng Đợi Render
            </span>
            {hasActiveJobs && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "3px 10px",
                  borderRadius: 12,
                  background: "rgba(139,92,246,0.1)",
                  border: "1px solid rgba(139,92,246,0.25)",
                }}
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "#8B5CF6",
                  }}
                />
                <span
                  style={{ fontSize: 11, color: "#8B5CF6", fontWeight: 600 }}
                >
                  Trực Tiếp
                </span>
              </div>
            )}
          </div>

          <div style={{ flex: 1 }} />

          <div style={{ display: "flex", gap: 6 }}>
            <button
              onClick={() => refetch()}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 11px",
                borderRadius: 7,
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                cursor: "pointer",
                color: "#8B8B9E",
                fontSize: 11,
                fontWeight: 500,
              }}
            >
              <RefreshCw size={11} /> Làm Mới
            </button>
            <a
              href="/"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 13px",
                borderRadius: 7,
                background: "linear-gradient(135deg, #8B5CF6, #7C3AED)",
                border: "none",
                cursor: "pointer",
                color: "white",
                fontSize: 11,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              <Plus size={12} /> Dự Án Mới
            </a>
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "40px 32px",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Stats */}
        <QueueStats jobs={allJobs} />

        {/* Filter tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
          {[
            { id: "all", label: "Tất Cả", count: allJobs.length },
            {
              id: "active",
              label: "Đang Chạy",
              count: allJobs.filter(
                (j) => j.status === "queued" || j.status === "processing",
              ).length,
            },
            {
              id: "completed",
              label: "Hoàn Thành",
              count: allJobs.filter((j) => j.status === "completed").length,
            },
            {
              id: "failed",
              label: "Thất Bại",
              count: allJobs.filter((j) => j.status === "failed").length,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 14px",
                borderRadius: 8,
                background:
                  filter === tab.id
                    ? "rgba(139,92,246,0.15)"
                    : "rgba(255,255,255,0.04)",
                border: `1px solid ${filter === tab.id ? "rgba(139,92,246,0.35)" : "rgba(255,255,255,0.07)"}`,
                cursor: "pointer",
                color: filter === tab.id ? "#8B5CF6" : "#8B8B9E",
                fontSize: 12,
                fontWeight: 500,
                transition: "all 0.15s",
              }}
            >
              {tab.label}
              {tab.count > 0 && (
                <span
                  style={{
                    padding: "1px 6px",
                    borderRadius: 4,
                    background:
                      filter === tab.id
                        ? "rgba(139,92,246,0.2)"
                        : "rgba(255,255,255,0.06)",
                    fontSize: 10,
                    fontWeight: 700,
                    color: filter === tab.id ? "#8B5CF6" : "#8B8B9E",
                  }}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Job Cards */}
        {isLoading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[1, 2].map((i) => (
              <div
                key={i}
                className="shimmer"
                style={{ height: 220, borderRadius: 20 }}
              />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              textAlign: "center",
              padding: "80px 32px",
              background: "rgba(22,22,31,0.5)",
              border: "1px dashed rgba(139,92,246,0.15)",
              borderRadius: 24,
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 18,
                margin: "0 auto 20px",
                background: "rgba(139,92,246,0.08)",
                border: "1px solid rgba(139,92,246,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <BarChart3 size={30} color="#4B4B5E" />
            </div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: "#F1F1F3",
                marginBottom: 8,
              }}
            >
              {filter === "all"
                ? "Chưa có tác vụ render"
                : `Không có tác vụ ${filter}`}
            </div>
            <div
              style={{
                fontSize: 13,
                color: "#8B8B9E",
                marginBottom: 24,
                maxWidth: 380,
                margin: "0 auto 24px",
              }}
            >
              {filter === "all"
                ? "Khởi động xuất hàng loạt từ editor để bắt đầu tạo video."
                : `Không tìm thấy tác vụ có trạng thái "${filter}".`}
            </div>
            <a
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "11px 24px",
                borderRadius: 10,
                background: "linear-gradient(135deg, #8B5CF6, #7C3AED)",
                color: "white",
                fontSize: 13,
                fontWeight: 600,
                textDecoration: "none",
                boxShadow: "0 6px 20px rgba(139,92,246,0.4)",
              }}
            >
              <Plus size={16} /> Bắt Đầu Dự Án
            </a>
          </motion.div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <AnimatePresence mode="popLayout">
              {jobs.map((job) => (
                <BatchJobCard
                  key={job.id}
                  job={job}
                  onDelete={() => deleteMutation.mutate(job.id)}
                  onRefresh={() => refetch()}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
