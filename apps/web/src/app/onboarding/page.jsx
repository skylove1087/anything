"use client";
import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";

const STEPS = [
  {
    id: "welcome",
    title: "Chào mừng đến VideoAI Studio! 🎬",
    subtitle: "Nền tảng tạo video AI chuyên nghiệp trong vài phút",
    icon: "🎉",
  },
  {
    id: "usecase",
    title: "Bạn muốn tạo video gì?",
    subtitle: "Giúp chúng tôi gợi ý template phù hợp nhất cho bạn",
    icon: "🎯",
  },
  {
    id: "experience",
    title: "Trình độ kinh nghiệm của bạn?",
    subtitle: "Chúng tôi sẽ điều chỉnh giao diện phù hợp",
    icon: "⭐",
  },
  {
    id: "brand",
    title: "Thông tin thương hiệu",
    subtitle: "Tùy chọn - Có thể thiết lập sau trong Brand Kit",
    icon: "🎨",
  },
  {
    id: "done",
    title: "Tất cả đã sẵn sàng!",
    subtitle: "Hãy bắt đầu tạo video đầu tiên của bạn",
    icon: "🚀",
  },
];

const USECASES = [
  {
    id: "tiktok",
    label: "TikTok / Reels",
    icon: "📱",
    desc: "Video ngắn viral",
  },
  {
    id: "youtube",
    label: "YouTube",
    icon: "▶️",
    desc: "Video dài, có chiều sâu",
  },
  {
    id: "marketing",
    label: "Marketing / Quảng cáo",
    icon: "📢",
    desc: "Quảng bá sản phẩm",
  },
  {
    id: "education",
    label: "Giáo dục / Tutorial",
    icon: "📚",
    desc: "Hướng dẫn, giảng dạy",
  },
  {
    id: "story",
    label: "Kể chuyện / Narrative",
    icon: "📖",
    desc: "Phim ngắn, câu chuyện",
  },
  { id: "other", label: "Khác", icon: "✨", desc: "Sáng tạo tự do" },
];

const LEVELS = [
  {
    id: "beginner",
    label: "Mới bắt đầu",
    icon: "🌱",
    desc: "Chưa từng tạo video AI",
  },
  {
    id: "intermediate",
    label: "Có kinh nghiệm",
    icon: "🔥",
    desc: "Đã dùng một số công cụ",
  },
  {
    id: "advanced",
    label: "Chuyên nghiệp",
    icon: "⚡",
    desc: "Creator / Marketer chuyên nghiệp",
  },
];

export default function OnboardingPage() {
  const { data: user } = useUser();
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState({
    usecase: "",
    level: "",
    brandName: "",
    tagline: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const pending = localStorage.getItem("pendingOnboarding");
      if (pending) {
        try {
          setSelected((s) => ({ ...s, ...JSON.parse(pending) }));
        } catch {}
      }
    }
  }, []);

  const handleFinish = async () => {
    setSaving(true);
    try {
      if (selected.brandName) {
        await fetch("/api/brand-kit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            brand_name: selected.brandName,
            tagline: selected.tagline,
          }),
        });
      }
      if (typeof window !== "undefined")
        localStorage.removeItem("pendingOnboarding");
      window.location.href = "/";
    } catch (e) {
      console.error(e);
      window.location.href = "/";
    }
    setSaving(false);
  };

  const current = STEPS[step];
  const progress = (step / (STEPS.length - 1)) * 100;

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-gray-500 mb-2">
            <span>
              Bước {step + 1} / {STEPS.length}
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="bg-[#13131a] border border-white/10 rounded-2xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">{current.icon}</div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {current.title}
            </h2>
            <p className="text-gray-400 text-sm">{current.subtitle}</p>
          </div>

          {/* Step content */}
          {step === 0 && (
            <div className="space-y-3 mb-6">
              {[
                { icon: "🤖", text: "Tạo kịch bản tự động bằng AI" },
                { icon: "🎙️", text: "Lồng tiếng chuyên nghiệp 50+ giọng" },
                { icon: "🎬", text: "Xuất video chất lượng cao" },
                { icon: "📱", text: "Tối ưu cho TikTok, YouTube, Instagram" },
              ].map((f, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 bg-white/5 rounded-xl p-3"
                >
                  <span className="text-2xl">{f.icon}</span>
                  <span className="text-gray-200 text-sm">{f.text}</span>
                </div>
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="grid grid-cols-2 gap-3 mb-6">
              {USECASES.map((u) => (
                <button
                  key={u.id}
                  onClick={() => setSelected((s) => ({ ...s, usecase: u.id }))}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    selected.usecase === u.id
                      ? "border-violet-500 bg-violet-500/10"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <div className="text-2xl mb-1">{u.icon}</div>
                  <div className="text-white text-sm font-medium">
                    {u.label}
                  </div>
                  <div className="text-gray-500 text-xs">{u.desc}</div>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3 mb-6">
              {LEVELS.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setSelected((s) => ({ ...s, level: l.id }))}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                    selected.level === l.id
                      ? "border-violet-500 bg-violet-500/10"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <span className="text-3xl">{l.icon}</span>
                  <div>
                    <div className="text-white font-medium">{l.label}</div>
                    <div className="text-gray-400 text-sm">{l.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tên thương hiệu / kênh
                </label>
                <input
                  type="text"
                  value={selected.brandName}
                  onChange={(e) =>
                    setSelected((s) => ({ ...s, brandName: e.target.value }))
                  }
                  placeholder="Ví dụ: Studio ABC, Kênh Review Tech..."
                  className="w-full bg-[#1a1a2e] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Slogan / Tagline
                </label>
                <input
                  type="text"
                  value={selected.tagline}
                  onChange={(e) =>
                    setSelected((s) => ({ ...s, tagline: e.target.value }))
                  }
                  placeholder="Ví dụ: Sáng tạo không giới hạn..."
                  className="w-full bg-[#1a1a2e] border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>
              <p className="text-xs text-gray-500">
                💡 Bạn có thể thiết lập chi tiết hơn trong Brand Kit sau
              </p>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3 mb-6">
              {[
                { icon: "✅", text: "Tài khoản đã được tạo thành công" },
                {
                  icon: "✅",
                  text: selected.brandName
                    ? `Brand Kit: ${selected.brandName}`
                    : "Brand Kit sẵn sàng thiết lập",
                },
                {
                  icon: "🎯",
                  text: `Mục tiêu: ${USECASES.find((u) => u.id === selected.usecase)?.label || "Đa dạng"}`,
                },
                {
                  icon: "⭐",
                  text: `Cấp độ: ${LEVELS.find((l) => l.id === selected.level)?.label || "Bất kỳ"}`,
                },
              ].map((f, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 bg-white/5 rounded-xl p-3"
                >
                  <span className="text-lg">{f.icon}</span>
                  <span className="text-gray-200 text-sm">{f.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3">
            {step > 0 && (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="flex-1 py-3 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 transition-colors font-medium"
              >
                Quay lại
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <button
                onClick={() => setStep((s) => s + 1)}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold transition-all shadow-lg shadow-violet-500/25"
              >
                {step === 3 && !selected.brandName ? "Bỏ qua" : "Tiếp theo →"}
              </button>
            ) : (
              <button
                onClick={handleFinish}
                disabled={saving}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold transition-all shadow-lg shadow-violet-500/25 disabled:opacity-50"
              >
                {saving ? "Đang lưu..." : "🚀 Bắt đầu ngay!"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
