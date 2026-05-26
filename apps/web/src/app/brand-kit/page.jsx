"use client";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useUser from "@/utils/useUser";
import {
  Palette,
  Save,
  ArrowLeft,
  Upload,
  Type,
  Droplets,
  Tag,
  Eye,
  CheckCircle2,
} from "lucide-react";

const FONT_OPTIONS = [
  "Inter",
  "Roboto",
  "Poppins",
  "Montserrat",
  "Playfair Display",
  "Oswald",
  "Raleway",
  "Nunito",
  "Lato",
  "Open Sans",
];

const COLOR_PRESETS = [
  {
    name: "Tím Violet",
    primary: "#8B5CF6",
    secondary: "#6D28D9",
    accent: "#EC4899",
  },
  {
    name: "Xanh Dương",
    primary: "#3B82F6",
    secondary: "#1D4ED8",
    accent: "#06B6D4",
  },
  {
    name: "Xanh Lá",
    primary: "#10B981",
    secondary: "#059669",
    accent: "#F59E0B",
  },
  { name: "Đỏ", primary: "#EF4444", secondary: "#DC2626", accent: "#F97316" },
  { name: "Cam", primary: "#F97316", secondary: "#EA580C", accent: "#EAB308" },
  { name: "Hồng", primary: "#EC4899", secondary: "#DB2777", accent: "#8B5CF6" },
  { name: "Tối", primary: "#6366F1", secondary: "#4F46E5", accent: "#14B8A6" },
  { name: "Vàng", primary: "#EAB308", secondary: "#CA8A04", accent: "#F97316" },
];

export default function BrandKitPage() {
  const { data: user } = useUser();
  const qc = useQueryClient();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    brand_name: "",
    logo_url: "",
    primary_color: "#8B5CF6",
    secondary_color: "#6D28D9",
    accent_color: "#EC4899",
    font_heading: "Inter",
    font_body: "Inter",
    tagline: "",
    watermark_text: "",
    watermark_enabled: false,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["brand-kit"],
    queryFn: async () => {
      const res = await fetch("/api/brand-kit");
      if (!res.ok) throw new Error("Lỗi tải brand kit");
      return res.json();
    },
  });

  useEffect(() => {
    if (data?.brand_kit) {
      setForm((f) => ({ ...f, ...data.brand_kit }));
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/brand-kit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Lưu thất bại");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries(["brand-kit"]);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
  });

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔒</div>
          <h2 className="text-white text-xl font-bold mb-2">
            Đăng nhập để tiếp tục
          </h2>
          <p className="text-gray-400 text-sm mb-6">
            Brand Kit yêu cầu tài khoản để lưu thiết lập
          </p>
          <a
            href="/account/signin"
            className="bg-violet-600 hover:bg-violet-500 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
          >
            Đăng nhập
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#0a0a0f] text-white"
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      {/* Header */}
      <div
        className="sticky top-0 z-50 border-b border-white/5"
        style={{
          background: "rgba(11,11,15,0.9)",
          backdropFilter: "blur(20px)",
        }}
      >
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/5 transition-colors"
            >
              <ArrowLeft size={16} color="#8B8B9E" />
            </a>
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #8B5CF6, #6D28D9)",
              }}
            >
              <Palette size={15} color="white" />
            </div>
            <span className="text-base font-bold">Brand Kit</span>
          </div>
          <button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all"
            style={{
              background: saved
                ? "rgba(16,185,129,0.15)"
                : "linear-gradient(135deg, #8B5CF6, #7C3AED)",
              border: saved ? "1px solid rgba(16,185,129,0.4)" : "none",
              color: saved ? "#10B981" : "white",
              boxShadow: saved ? "none" : "0 4px 14px rgba(139,92,246,0.4)",
            }}
          >
            {saved ? (
              <>
                <CheckCircle2 size={14} /> Đã lưu!
              </>
            ) : saveMutation.isPending ? (
              "Đang lưu..."
            ) : (
              <>
                <Save size={14} /> Lưu thay đổi
              </>
            )}
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left: Settings */}
        <div className="space-y-6">
          {/* Brand Identity */}
          <div
            className="rounded-2xl border border-white/8 p-6"
            style={{ background: "rgba(19,19,26,0.8)" }}
          >
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Tag size={15} color="#8B5CF6" /> Thông tin thương hiệu
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2 block">
                  Tên thương hiệu / Kênh
                </label>
                <input
                  value={form.brand_name}
                  onChange={(e) => update("brand_name", e.target.value)}
                  placeholder="Studio ABC, Kênh Review Tech..."
                  className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none transition-colors"
                  style={{
                    background: "#0b0b0f",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2 block">
                  Tagline / Slogan
                </label>
                <input
                  value={form.tagline}
                  onChange={(e) => update("tagline", e.target.value)}
                  placeholder="Sáng tạo không giới hạn..."
                  className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none transition-colors"
                  style={{
                    background: "#0b0b0f",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2 block">
                  URL Logo
                </label>
                <input
                  value={form.logo_url}
                  onChange={(e) => update("logo_url", e.target.value)}
                  placeholder="https://example.com/logo.png"
                  className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none transition-colors"
                  style={{
                    background: "#0b0b0f",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Colors */}
          <div
            className="rounded-2xl border border-white/8 p-6"
            style={{ background: "rgba(19,19,26,0.8)" }}
          >
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Droplets size={15} color="#8B5CF6" /> Màu sắc thương hiệu
            </h3>
            {/* Color presets */}
            <div className="grid grid-cols-4 gap-2 mb-5">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => {
                    update("primary_color", preset.primary);
                    update("secondary_color", preset.secondary);
                    update("accent_color", preset.accent);
                  }}
                  className="p-2 rounded-lg border transition-all hover:border-violet-400"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border:
                      form.primary_color === preset.primary
                        ? "1px solid #8B5CF6"
                        : "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <div className="flex gap-1 mb-1">
                    {[preset.primary, preset.secondary, preset.accent].map(
                      (c, i) => (
                        <div
                          key={i}
                          className="flex-1 h-3 rounded"
                          style={{ background: c }}
                        />
                      ),
                    )}
                  </div>
                  <div className="text-[9px] text-gray-500 text-center">
                    {preset.name}
                  </div>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: "primary_color", label: "Màu chính" },
                { key: "secondary_color", label: "Màu phụ" },
                { key: "accent_color", label: "Màu nhấn" },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="text-xs text-gray-400 mb-2 block">
                    {label}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={form[key]}
                      onChange={(e) => update(key, e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer border-0"
                      style={{ background: "none" }}
                    />
                    <span className="text-xs text-gray-400 font-mono">
                      {form[key]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fonts */}
          <div
            className="rounded-2xl border border-white/8 p-6"
            style={{ background: "rgba(19,19,26,0.8)" }}
          >
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Type size={15} color="#8B5CF6" /> Font chữ
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: "font_heading", label: "Font tiêu đề" },
                { key: "font_body", label: "Font nội dung" },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="text-xs text-gray-400 font-semibold uppercase tracking-wider mb-2 block">
                    {label}
                  </label>
                  <select
                    value={form[key]}
                    onChange={(e) => update(key, e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl text-sm text-white focus:outline-none"
                    style={{
                      background: "#0b0b0f",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Watermark */}
          <div
            className="rounded-2xl border border-white/8 p-6"
            style={{ background: "rgba(19,19,26,0.8)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Eye size={15} color="#8B5CF6" /> Watermark video
              </h3>
              <button
                onClick={() =>
                  update("watermark_enabled", !form.watermark_enabled)
                }
                className="relative w-11 h-6 rounded-full transition-colors"
                style={{
                  background: form.watermark_enabled
                    ? "#8B5CF6"
                    : "rgba(255,255,255,0.1)",
                }}
              >
                <div
                  className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all"
                  style={{
                    left: form.watermark_enabled ? "calc(100% - 22px)" : "2px",
                  }}
                />
              </button>
            </div>
            {form.watermark_enabled && (
              <input
                value={form.watermark_text}
                onChange={(e) => update("watermark_text", e.target.value)}
                placeholder="© Studio ABC 2026"
                className="w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none"
                style={{
                  background: "#0b0b0f",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              />
            )}
          </div>
        </div>

        {/* Right: Preview */}
        <div className="space-y-4">
          <div className="sticky top-20">
            <div
              className="rounded-2xl border border-white/8 p-6"
              style={{ background: "rgba(19,19,26,0.8)" }}
            >
              <h3 className="text-sm font-bold text-white mb-5 flex items-center gap-2">
                <Eye size={15} color="#8B5CF6" /> Xem trước
              </h3>

              {/* Video preview mock */}
              <div
                className="rounded-xl overflow-hidden mb-4"
                style={{
                  background: "#000",
                  aspectRatio: "16/9",
                  position: "relative",
                }}
              >
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3"
                  style={{
                    background: `linear-gradient(135deg, ${form.primary_color}22, ${form.secondary_color}11)`,
                  }}
                >
                  {form.logo_url ? (
                    <img
                      src={form.logo_url}
                      alt="logo"
                      className="h-12 object-contain"
                    />
                  ) : (
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black text-white"
                      style={{
                        background: `linear-gradient(135deg, ${form.primary_color}, ${form.secondary_color})`,
                      }}
                    >
                      {form.brand_name?.[0]?.toUpperCase() || "B"}
                    </div>
                  )}
                  <div className="text-center px-4">
                    <div
                      className="text-white font-bold text-lg"
                      style={{ fontFamily: form.font_heading }}
                    >
                      {form.brand_name || "Tên thương hiệu"}
                    </div>
                    {form.tagline && (
                      <div
                        className="text-sm mt-1"
                        style={{
                          color: form.accent_color,
                          fontFamily: form.font_body,
                        }}
                      >
                        {form.tagline}
                      </div>
                    )}
                  </div>
                </div>
                {form.watermark_enabled && form.watermark_text && (
                  <div
                    className="absolute bottom-2 right-3 text-[10px] text-white/50"
                    style={{ fontFamily: form.font_body }}
                  >
                    {form.watermark_text}
                  </div>
                )}
              </div>

              {/* Color swatch */}
              <div className="flex gap-2 mb-4">
                {[
                  form.primary_color,
                  form.secondary_color,
                  form.accent_color,
                ].map((c, i) => (
                  <div
                    key={i}
                    className="flex-1 h-8 rounded-lg"
                    style={{ background: c }}
                  />
                ))}
              </div>

              {/* Typography */}
              <div
                className="space-y-2 p-4 rounded-xl"
                style={{ background: "rgba(0,0,0,0.3)" }}
              >
                <div
                  className="text-lg font-bold"
                  style={{
                    fontFamily: form.font_heading,
                    color: form.primary_color,
                  }}
                >
                  Tiêu đề Video ({form.font_heading})
                </div>
                <div
                  className="text-sm text-gray-300"
                  style={{ fontFamily: form.font_body }}
                >
                  Nội dung phụ đề sẽ hiển thị với font {form.font_body} nhất
                  quán trong toàn bộ video.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
