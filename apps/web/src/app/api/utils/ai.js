/**
 * AI Utility Layer - VisionAI Studio
 * Ưu tiên: Proxy v98store → Google Gemini Free → OpenAI (fallback)
 *
 * Cấu hình qua biến môi trường:
 *   ULTRA_PROXY_URL         = https://v98store.com/v1/chat/completions
 *   ULTRA_PROXY_MODEL       = gpt-5-chat-latest
 *   ULTRA_IMAGE_PROXY_URL   = https://v98store.com/v1/images/generations
 *   ULTRA_PROXY_KEY         = <api key cho proxy>
 *   GEMINI_API_KEY          = <google gemini free key>
 *   OPENAI_API_KEY          = <openai fallback>
 */

const PROXY_URL =
  process.env.ULTRA_PROXY_URL || "https://v98store.com/v1/chat/completions";

const PROXY_MODEL = process.env.ULTRA_PROXY_MODEL || "gpt-5-chat-latest";

const IMAGE_PROXY_URL =
  process.env.ULTRA_IMAGE_PROXY_URL ||
  "https://v98store.com/v1/images/generations";

const PROXY_KEY = process.env.ULTRA_PROXY_KEY || "";
const GEMINI_KEY = process.env.GEMINI_API_KEY || "";
const OPENAI_KEY = process.env.OPENAI_API_KEY || "";

// ─── Danh sách model Gemini Free ─────────────────────────────────────────────
const GEMINI_MODELS = [
  "gemini-2.5-flash-preview-05-20",
  "gemini-2.0-flash",
  "gemini-1.5-flash-8b",
  "gemini-1.5-flash",
];

const GEMINI_API_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models";

// ─── Helper: kiểm tra provider nào khả dụng ──────────────────────────────────
export function getAvailableProviders() {
  return {
    proxy: !!PROXY_KEY,
    gemini: !!GEMINI_KEY,
    openai: !!OPENAI_KEY,
    any: !!(PROXY_KEY || GEMINI_KEY || OPENAI_KEY),
  };
}

// ─── CHAT COMPLETION ─────────────────────────────────────────────────────────

/**
 * Gọi Proxy v98store (OpenAI-compatible endpoint)
 */
async function callProxy({
  messages,
  temperature = 0.8,
  maxTokens = 3000,
  jsonMode = false,
}) {
  const body = {
    model: PROXY_MODEL,
    messages,
    temperature,
    max_tokens: maxTokens,
  };
  if (jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const res = await fetch(PROXY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${PROXY_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      `Proxy v98store lỗi [${res.status}]: ${errText.slice(0, 200)}`,
    );
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || "";
  return text;
}

/**
 * Gọi Google Gemini Free API (thử tuần tự từng model)
 */
async function callGemini({
  systemPrompt,
  userMessage,
  temperature = 0.8,
  maxTokens = 3000,
  jsonMode = false,
}) {
  let lastError = null;

  for (const model of GEMINI_MODELS) {
    try {
      const url = `${GEMINI_API_BASE}/${model}:generateContent?key=${GEMINI_KEY}`;

      // Gemini dùng format khác: systemInstruction + contents
      const body = {
        systemInstruction: systemPrompt
          ? { parts: [{ text: systemPrompt }] }
          : undefined,
        contents: [{ role: "user", parts: [{ text: userMessage }] }],
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
          ...(jsonMode ? { responseMimeType: "application/json" } : {}),
        },
      };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.status === 429 || res.status === 503) {
        // Rate limit → thử model tiếp theo
        lastError = new Error(`Gemini ${model} bị giới hạn tốc độ`);
        continue;
      }

      if (!res.ok) {
        const errText = await res.text();
        lastError = new Error(
          `Gemini ${model} lỗi [${res.status}]: ${errText.slice(0, 200)}`,
        );
        continue;
      }

      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!text) {
        lastError = new Error(`Gemini ${model} trả về nội dung trống`);
        continue;
      }
      console.log(`[AI] Gemini thành công: ${model}`);
      return text;
    } catch (err) {
      lastError = err;
      continue;
    }
  }

  throw lastError || new Error("Tất cả model Gemini đều thất bại");
}

/**
 * Gọi OpenAI (fallback cuối)
 */
async function callOpenAI({
  messages,
  temperature = 0.8,
  maxTokens = 3000,
  jsonMode = false,
}) {
  const body = {
    model: "gpt-4o-mini",
    messages,
    temperature,
    max_tokens: maxTokens,
  };
  if (jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI lỗi [${res.status}]: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

/**
 * Hàm chính: gọi AI với fallback tự động
 * Thứ tự ưu tiên: Proxy → Gemini → OpenAI
 *
 * @param {Object} opts
 * @param {string} opts.systemPrompt
 * @param {string} opts.userMessage
 * @param {number} [opts.temperature=0.8]
 * @param {number} [opts.maxTokens=3000]
 * @param {boolean} [opts.jsonMode=false] - yêu cầu JSON output
 * @param {'proxy'|'gemini'|'openai'|'auto'} [opts.provider='auto']
 * @returns {Promise<string>}
 */
export async function chatCompletion({
  systemPrompt = "",
  userMessage,
  temperature = 0.8,
  maxTokens = 3000,
  jsonMode = false,
  provider = "auto",
}) {
  const messages = [];
  if (systemPrompt) messages.push({ role: "system", content: systemPrompt });
  messages.push({ role: "user", content: userMessage });

  const errors = [];

  // 1. Proxy v98store (ưu tiên cao nhất)
  if ((provider === "auto" || provider === "proxy") && PROXY_KEY) {
    try {
      console.log("[AI] Thử Proxy v98store...");
      const result = await callProxy({
        messages,
        temperature,
        maxTokens,
        jsonMode,
      });
      console.log("[AI] Proxy v98store thành công ✓");
      return result;
    } catch (err) {
      console.warn("[AI] Proxy v98store thất bại:", err.message);
      errors.push(`Proxy: ${err.message}`);
    }
  }

  // 2. Gemini Free
  if ((provider === "auto" || provider === "gemini") && GEMINI_KEY) {
    try {
      console.log("[AI] Thử Gemini Free...");
      const result = await callGemini({
        systemPrompt,
        userMessage,
        temperature,
        maxTokens,
        jsonMode,
      });
      console.log("[AI] Gemini Free thành công ✓");
      return result;
    } catch (err) {
      console.warn("[AI] Gemini Free thất bại:", err.message);
      errors.push(`Gemini: ${err.message}`);
    }
  }

  // 3. OpenAI (fallback cuối)
  if ((provider === "auto" || provider === "openai") && OPENAI_KEY) {
    try {
      console.log("[AI] Thử OpenAI fallback...");
      const result = await callOpenAI({
        messages,
        temperature,
        maxTokens,
        jsonMode,
      });
      console.log("[AI] OpenAI thành công ✓");
      return result;
    } catch (err) {
      console.warn("[AI] OpenAI thất bại:", err.message);
      errors.push(`OpenAI: ${err.message}`);
    }
  }

  throw new Error(`Tất cả nhà cung cấp AI đều thất bại:\n${errors.join("\n")}`);
}

/**
 * Tiện ích: parse JSON từ phản hồi AI (hỗ trợ cả markdown code blocks)
 */
export function parseAIJson(text) {
  if (!text) throw new Error("AI trả về nội dung trống");

  // Thử parse thẳng
  try {
    return JSON.parse(text);
  } catch (_) {}

  // Loại bỏ markdown code blocks ```json ... ```
  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (match) {
    try {
      return JSON.parse(match[1].trim());
    } catch (_) {}
  }

  // Tìm JSON object đầu tiên
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end !== -1) {
    try {
      return JSON.parse(text.slice(start, end + 1));
    } catch (_) {}
  }

  throw new Error("Không thể parse JSON từ phản hồi AI: " + text.slice(0, 200));
}

// ─── IMAGE GENERATION ────────────────────────────────────────────────────────

/**
 * Tạo ảnh qua Proxy v98store image endpoint
 */
async function generateImageProxy({ prompt, size = "1024x1024", n = 1 }) {
  const res = await fetch(IMAGE_PROXY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${PROXY_KEY}`,
    },
    body: JSON.stringify({
      model: "dall-e-3",
      prompt,
      n,
      size,
      response_format: "url",
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      `Image Proxy lỗi [${res.status}]: ${errText.slice(0, 200)}`,
    );
  }

  const data = await res.json();
  return data.data?.[0]?.url || null;
}

/**
 * Tạo ảnh qua Gemini Imagen (nếu hỗ trợ)
 */
async function generateImageGemini({ prompt }) {
  const url = `${GEMINI_API_BASE}/imagen-3.0-generate-001:predict?key=${GEMINI_KEY}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      instances: [{ prompt }],
      parameters: { sampleCount: 1, aspectRatio: "16:9" },
    }),
  });

  if (!res.ok) throw new Error(`Gemini Imagen lỗi [${res.status}]`);
  const data = await res.json();
  const b64 = data.predictions?.[0]?.bytesBase64Encoded;
  if (!b64) throw new Error("Gemini Imagen không trả về ảnh");
  return `data:image/png;base64,${b64}`;
}

/**
 * Tạo ảnh qua OpenAI DALL-E (fallback)
 */
async function generateImageOpenAI({ prompt, size = "1024x1024" }) {
  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_KEY}`,
    },
    body: JSON.stringify({
      model: "dall-e-3",
      prompt,
      n: 1,
      size,
      quality: "standard",
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      `OpenAI Image lỗi [${res.status}]: ${errText.slice(0, 200)}`,
    );
  }

  const data = await res.json();
  return data.data?.[0]?.url || null;
}

/**
 * Tạo ảnh với fallback tự động
 * Proxy → Gemini Imagen → OpenAI DALL-E
 */
export async function generateImage({ prompt, size = "1024x1024" }) {
  const errors = [];

  if (PROXY_KEY) {
    try {
      console.log("[AI Image] Thử Image Proxy v98store...");
      const url = await generateImageProxy({ prompt, size });
      if (url) {
        console.log("[AI Image] Image Proxy thành công ✓");
        return { url, provider: "proxy" };
      }
    } catch (err) {
      errors.push(`Image Proxy: ${err.message}`);
      console.warn("[AI Image] Image Proxy thất bại:", err.message);
    }
  }

  if (GEMINI_KEY) {
    try {
      console.log("[AI Image] Thử Gemini Imagen...");
      const url = await generateImageGemini({ prompt });
      if (url) {
        console.log("[AI Image] Gemini Imagen thành công ✓");
        return { url, provider: "gemini" };
      }
    } catch (err) {
      errors.push(`Gemini Imagen: ${err.message}`);
      console.warn("[AI Image] Gemini Imagen thất bại:", err.message);
    }
  }

  if (OPENAI_KEY) {
    try {
      console.log("[AI Image] Thử OpenAI DALL-E...");
      const url = await generateImageOpenAI({ prompt, size });
      if (url) {
        console.log("[AI Image] OpenAI DALL-E thành công ✓");
        return { url, provider: "openai" };
      }
    } catch (err) {
      errors.push(`OpenAI DALL-E: ${err.message}`);
      console.warn("[AI Image] OpenAI DALL-E thất bại:", err.message);
    }
  }

  throw new Error(
    `Tất cả nhà cung cấp tạo ảnh đều thất bại:\n${errors.join("\n")}`,
  );
}

// ─── EXPORT PROVIDER STATUS ───────────────────────────────────────────────────
export function getProviderStatus() {
  return {
    proxy: {
      available: !!PROXY_KEY,
      url: PROXY_URL,
      model: PROXY_MODEL,
      imageUrl: IMAGE_PROXY_URL,
    },
    gemini: {
      available: !!GEMINI_KEY,
      models: GEMINI_MODELS,
    },
    openai: {
      available: !!OPENAI_KEY,
    },
    priority: ["proxy", "gemini", "openai"].filter((p) =>
      p === "proxy"
        ? !!PROXY_KEY
        : p === "gemini"
          ? !!GEMINI_KEY
          : !!OPENAI_KEY,
    ),
  };
}
