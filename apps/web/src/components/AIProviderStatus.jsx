"use client";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Cpu,
  CheckCircle2,
  XCircle,
  Loader,
  ChevronDown,
  Zap,
  RefreshCw,
  FlaskConical,
  Image,
  MessageSquare,
  AlertCircle,
  Settings,
  ChevronUp,
} from "lucide-react";

const PROVIDER_CONFIG = {
  proxy: {
    ten: "Proxy v98store",
    bieu: "⚡",
    mau: "#F59E0B",
    moTa: "gpt-5-chat-latest (Ưu tiên 1)",
    huongDan: "Đặt ULTRA_PROXY_KEY trong biến môi trường",
  },
  gemini: {
    ten: "Google Gemini Free",
    bieu: "🔷",
    mau: "#06B6D4",
    moTa: "gemini-2.5-flash, 2.0-flash... (Ưu tiên 2)",
    huongDan: "Đặt GEMINI_API_KEY — miễn phí tại aistudio.google.com",
  },
  openai: {
    ten: "OpenAI GPT-4o",
    bieu: "🤖",
    mau: "#10B981",
    moTa: "gpt-4o-mini (Fallback cuối)",
    huongDan: "Đặt OPENAI_API_KEY trong biến môi trường",
  },
};

function ProviderRow({ id, config, available, onTest }) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "chat", provider: id }),
      });
      const data = await res.json();
      setTestResult({
        ok: data.success,
        latency: data.latency_ms,
        msg: data.success ? `${data.latency_ms}ms` : data.error,
      });
    } catch (e) {
      setTestResult({ ok: false, msg: "Lỗi kết nối" });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div
      style={{
        padding: "10px 12px",
        borderRadius: 10,
        background: available ? `${config.mau}08` : "rgba(255,255,255,0.02)",
        border: `1px solid ${available ? `${config.mau}25` : "rgba(255,255,255,0.05)"}`,
        transition: "all 0.2s",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 18, flexShrink: 0 }}>{config.bieu}</span>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: available ? "#F1F1F3" : "#4B4B5E",
              }}
            >
              {config.ten}
            </span>
            {available ? (
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  padding: "1px 6px",
                  borderRadius: 4,
                  background: `${config.mau}20`,
                  color: config.mau,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                SẴN SÀNG
              </span>
            ) : (
              <span
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  padding: "1px 6px",
                  borderRadius: 4,
                  background: "rgba(255,255,255,0.05)",
                  color: "#4B4B5E",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                }}
              >
                CHƯA CẤU HÌNH
              </span>
            )}
          </div>
          <div style={{ fontSize: 10, color: "#8B8B9E", marginTop: 1 }}>
            {config.moTa}
          </div>
          {!available && (
            <div
              style={{
                fontSize: 9,
                color: "#4B4B5E",
                marginTop: 2,
                fontStyle: "italic",
              }}
            >
              💡 {config.huongDan}
            </div>
          )}
        </div>
        {available && (
          <button
            onClick={handleTest}
            disabled={testing}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "4px 8px",
              borderRadius: 6,
              flexShrink: 0,
              background: testResult?.ok
                ? "rgba(16,185,129,0.12)"
                : testResult?.ok === false
                  ? "rgba(239,68,68,0.1)"
                  : `${config.mau}12`,
              border: `1px solid ${testResult?.ok ? "rgba(16,185,129,0.25)" : testResult?.ok === false ? "rgba(239,68,68,0.2)" : `${config.mau}25`}`,
              cursor: testing ? "wait" : "pointer",
              color: testResult?.ok
                ? "#10B981"
                : testResult?.ok === false
                  ? "#EF4444"
                  : config.mau,
              fontSize: 10,
              fontWeight: 600,
              transition: "all 0.2s",
            }}
          >
            {testing ? (
              <Loader
                size={10}
                style={{ animation: "spin-slow 1s linear infinite" }}
              />
            ) : testResult?.ok ? (
              <CheckCircle2 size={10} />
            ) : testResult?.ok === false ? (
              <XCircle size={10} />
            ) : (
              <FlaskConical size={10} />
            )}
            {testing ? "Kiểm Tra..." : testResult ? testResult.msg : "Test"}
          </button>
        )}
      </div>
    </div>
  );
}

export default function AIProviderStatus({ compact = false }) {
  const [expanded, setExpanded] = useState(false);
  const [testingImage, setTestingImage] = useState(false);
  const [imageTestResult, setImageTestResult] = useState(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["ai-providers"],
    queryFn: async () => {
      const res = await fetch("/api/ai");
      if (!res.ok) throw new Error("Không thể tải trạng thái");
      return res.json();
    },
    refetchInterval: 30000,
  });

  const providers = data?.providers;
  const priority = providers?.priority || [];
  const anyAvailable = priority.length > 0;

  const handleTestImage = async () => {
    setTestingImage(true);
    setImageTestResult(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "image",
          prompt: "A beautiful sunset over mountains, cinematic, 4K",
        }),
      });
      const data = await res.json();
      setImageTestResult({
        ok: data.success,
        provider: data.provider,
        latency: data.latency_ms,
        url: data.imageUrl,
      });
    } catch (e) {
      setImageTestResult({ ok: false });
    } finally {
      setTestingImage(false);
    }
  };

  if (compact) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "4px 10px",
          borderRadius: 8,
          background: anyAvailable
            ? "rgba(16,185,129,0.08)"
            : "rgba(239,68,68,0.08)",
          border: `1px solid ${anyAvailable ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)"}`,
          cursor: "pointer",
        }}
        onClick={() => setExpanded(!expanded)}
      >
        <div
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: anyAvailable ? "#10B981" : "#EF4444",
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontSize: 10,
            fontWeight: 600,
            color: anyAvailable ? "#10B981" : "#EF4444",
          }}
        >
          {isLoading
            ? "Đang kiểm tra..."
            : anyAvailable
              ? `AI: ${priority[0]}`
              : "Chưa cấu hình AI"}
        </span>
        {expanded ? (
          <ChevronUp size={10} color="#8B8B9E" />
        ) : (
          <ChevronDown size={10} color="#8B8B9E" />
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        background: "#0E0E15",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: 16,
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div
        onClick={() => setExpanded(!expanded)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "12px 14px",
          cursor: "pointer",
          background: anyAvailable
            ? "rgba(16,185,129,0.04)"
            : "rgba(239,68,68,0.04)",
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 7,
            flexShrink: 0,
            background: anyAvailable
              ? "rgba(16,185,129,0.12)"
              : "rgba(239,68,68,0.12)",
            border: `1px solid ${anyAvailable ? "rgba(16,185,129,0.25)" : "rgba(239,68,68,0.25)"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Cpu size={13} color={anyAvailable ? "#10B981" : "#EF4444"} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "#F1F1F3" }}>
            Nhà Cung Cấp AI
          </div>
          <div
            style={{
              fontSize: 10,
              color: anyAvailable ? "#10B981" : "#EF4444",
              marginTop: 1,
            }}
          >
            {isLoading
              ? "Đang tải..."
              : anyAvailable
                ? `${priority.length} khả dụng · Ưu tiên: ${PROVIDER_CONFIG[priority[0]]?.ten}`
                : "Chưa có provider nào được cấu hình"}
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            refetch();
          }}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 3,
          }}
        >
          <RefreshCw size={11} color="#8B8B9E" />
        </button>
        {expanded ? (
          <ChevronUp size={13} color="#8B8B9E" />
        ) : (
          <ChevronDown size={13} color="#8B8B9E" />
        )}
      </div>

      {expanded && (
        <div
          style={{
            padding: "10px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {/* Priority indicator */}
          {priority.length > 0 && (
            <div
              style={{
                padding: "8px 10px",
                borderRadius: 8,
                marginBottom: 2,
                background: "rgba(139,92,246,0.08)",
                border: "1px solid rgba(139,92,246,0.15)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Zap size={11} color="#8B5CF6" />
              <span style={{ fontSize: 10, color: "#8B8B9E" }}>
                Thứ tự ưu tiên:{" "}
                {priority.map((p, i) => (
                  <span key={p}>
                    <span
                      style={{
                        color: PROVIDER_CONFIG[p]?.mau,
                        fontWeight: 600,
                      }}
                    >
                      {PROVIDER_CONFIG[p]?.ten}
                    </span>
                    {i < priority.length - 1 && (
                      <span style={{ color: "#4B4B5E" }}> → </span>
                    )}
                  </span>
                ))}
              </span>
            </div>
          )}

          {/* Provider rows */}
          {Object.entries(PROVIDER_CONFIG).map(([id, cfg]) => (
            <ProviderRow
              key={id}
              id={id}
              config={cfg}
              available={providers?.[id]?.available || false}
            />
          ))}

          {/* Test Image Generation */}
          <div
            style={{
              marginTop: 4,
              padding: "10px 12px",
              borderRadius: 10,
              background: "rgba(139,92,246,0.06)",
              border: "1px solid rgba(139,92,246,0.12)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: imageTestResult?.url ? 8 : 0,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Image size={12} color="#8B5CF6" />
                <span
                  style={{ fontSize: 11, fontWeight: 600, color: "#F1F1F3" }}
                >
                  Test Tạo Ảnh Cảnh
                </span>
              </div>
              <button
                onClick={handleTestImage}
                disabled={testingImage || !anyAvailable}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  padding: "4px 10px",
                  borderRadius: 6,
                  background: "rgba(139,92,246,0.15)",
                  border: "1px solid rgba(139,92,246,0.3)",
                  cursor:
                    testingImage || !anyAvailable ? "not-allowed" : "pointer",
                  color: "#8B5CF6",
                  fontSize: 10,
                  fontWeight: 600,
                  opacity: !anyAvailable ? 0.5 : 1,
                }}
              >
                {testingImage ? (
                  <Loader
                    size={10}
                    style={{ animation: "spin-slow 1s linear infinite" }}
                  />
                ) : (
                  <FlaskConical size={10} />
                )}
                {testingImage ? "Đang Tạo..." : "Test Ảnh"}
              </button>
            </div>
            {imageTestResult && (
              <div style={{ marginTop: 8 }}>
                {imageTestResult.ok ? (
                  <div>
                    <div
                      style={{
                        fontSize: 10,
                        color: "#10B981",
                        marginBottom: 6,
                      }}
                    >
                      ✓ Thành công qua {imageTestResult.provider} ·{" "}
                      {imageTestResult.latency}ms
                    </div>
                    {imageTestResult.url && (
                      <img
                        src={imageTestResult.url}
                        alt="Test ảnh AI"
                        style={{
                          width: "100%",
                          borderRadius: 8,
                          border: "1px solid rgba(255,255,255,0.1)",
                          maxHeight: 120,
                          objectFit: "cover",
                        }}
                      />
                    )}
                  </div>
                ) : (
                  <div style={{ fontSize: 10, color: "#EF4444" }}>
                    ✗ Tạo ảnh thất bại
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Env vars guide */}
          {!anyAvailable && (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: 10,
                background: "rgba(245,158,11,0.06)",
                border: "1px solid rgba(245,158,11,0.15)",
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  color: "#F59E0B",
                  fontWeight: 600,
                  marginBottom: 6,
                }}
              >
                ⚠️ Cần thêm ít nhất 1 API key:
              </div>
              {[
                { key: "ULTRA_PROXY_KEY", mo: "Lấy từ v98store.com" },
                {
                  key: "GEMINI_API_KEY",
                  mo: "Miễn phí tại aistudio.google.com",
                },
                { key: "OPENAI_API_KEY", mo: "Có phí tại platform.openai.com" },
              ].map(({ key, mo }) => (
                <div
                  key={key}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 6,
                    marginBottom: 4,
                  }}
                >
                  <code
                    style={{
                      fontSize: 9,
                      background: "rgba(0,0,0,0.3)",
                      padding: "1px 5px",
                      borderRadius: 4,
                      color: "#F59E0B",
                      whiteSpace: "nowrap",
                      flexShrink: 0,
                    }}
                  >
                    {key}
                  </code>
                  <span style={{ fontSize: 9, color: "#8B8B9E" }}>{mo}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
