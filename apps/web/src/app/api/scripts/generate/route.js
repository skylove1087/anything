import {
  chatCompletion,
  parseAIJson,
  getAvailableProviders,
} from "@/app/api/utils/ai";

export async function POST(request) {
  try {
    const { prompt, genre, sceneCount, characterName, style, aspectRatio } =
      await request.json();

    const providers = getAvailableProviders();
    if (!providers.any) {
      return Response.json(
        {
          error:
            "Chưa cấu hình API key nào. Cần ít nhất một trong: ULTRA_PROXY_KEY, GEMINI_API_KEY, OPENAI_API_KEY",
        },
        { status: 400 },
      );
    }

    const genreInstructions = {
      short_form:
        "Tạo kịch bản phong cách TikTok/Reels/Shorts cực kỳ lôi cuốn, nhịp điệu nhanh, sắc bén dưới 60 giây. Bắt buộc có câu giật tít (Hook) gây tò mò cực độ ở 3 giây đầu tiên để giữ chân người xem.",
      explainer:
        "Tạo kịch bản video giải thích sâu sắc, mang tính giáo dục, có lập luận logic chặt chẽ, ngôn từ thông thái nhưng dễ hiểu, kèm theo kêu gọi hành động (CTA) cực kỳ thuyết phục.",
      cinematic:
        "Tạo kịch bản mang đậm chất điện ảnh nghệ thuật (Cinematic storytelling), cốt truyện có chiều sâu, tạo sự tò mò và đẩy cao trào kịch tính, khơi gợi cảm xúc mạnh mẽ nơi người xem.",
      sales_promo:
        "Tạo kịch bản quảng cáo bán hàng siêu thuyết phục (high-conversion copy). Nêu bật nỗi đau khách hàng, đưa ra giải pháp đột phá, chứng minh uy tín và chốt hạ bằng lời kêu gọi hành động khẩn cấp đầy kích thích.",
    };

    const systemPrompt = `Bạn là chuyên gia biên kịch video AI xuất sắc và nghệ sĩ thiết kế phân cảnh (storyboard artist) hàng đầu. Bạn tạo ra các kịch bản video vô cùng thuyết phục, giàu tính kỹ thuật điện ảnh và được tối ưu hoàn hảo cho việc tạo hình ảnh/video bằng các công cụ AI cao cấp.

${genreInstructions[genre] || genreInstructions.short_form}

BẮT BUỘC TUÂN THỦ CÁC QUY TẮC CHẤT LƯỢNG SAU:
1. LỜI THOẠI (Trường "script"):
   - Viết bằng Tiếng Việt 100%.
   - Ngôn từ phải cực kỳ chọn lọc, thuyết phục, có nhịp điệu trôi chảy, sử dụng nghệ thuật thôi miên bằng ngôn từ (copywriting đỉnh cao).
   - Tuyệt đối tránh các câu văn chung chung, sáo rỗng. Hãy viết những câu nói chất lượng, có sức nặng tâm lý và lay động người nghe.

2. MÔ TẢ HÌNH ẢNH (Trường "videoPrompt"):
   - BẮT BUỘC viết hoàn toàn bằng TIẾNG ANH (vì AI tạo hình ảnh/video hiểu tiếng Anh tốt hơn 10 lần và tạo ra sản phẩm đẹp vượt trội).
   - Phải cực kỳ chi tiết, đậm chất kỹ thuật điện ảnh (Cinematic technical words).
   - Luôn bao gồm các thông số kỹ thuật giả lập:
     * Loại cảnh quay & Góc máy (ví dụ: Close-up shot, extreme wide shot, eye-level, low-angle shot, cinematic composition).
     * Thiết bị & Lens (ví dụ: shot on 35mm lens, f/1.8 aperture, shallow depth of field, sharp focus).
     * Ánh sáng chuyên nghiệp (ví dụ: volumetric lighting, cinematic lighting, dramatic contrast, golden hour glow, neon rim light, soft shadows).
     * Độ chi tiết & Chất lượng render (ví dụ: photorealistic, highly detailed textures, 8k resolution, raw photo, unreal engine 5 render, octane render, cinematic color grading).
     * Mô tả hành động cụ thể, bảng màu (color palette), môi trường sương mù, khói bụi để tạo bầu không khí sống động.
   - Độ dài ít nhất 50 từ tiếng Anh chuyên sâu.

BẮT BUỘC trả về CHỈ một đối tượng JSON hợp lệ theo cấu trúc sau:
{
  "title": "Tiêu đề video",
  "totalDuration": 30,
  "scenes": [
    {
      "sceneNumber": 1,
      "script": "Lời thoại/lồng tiếng bằng tiếng Việt cực kỳ lôi cuốn và thuyết phục cho cảnh này",
      "videoPrompt": "Highly detailed cinematic technical prompt in English for AI video generation. Must contain shot type, camera movement, professional lighting, lens setup, color grading, and rendering style keywords. At least 50 words.",
      "cameraMovement": "static|pan_left|pan_right|zoom_in|zoom_out|dolly_in|dolly_out|orbit|tilt_up|tilt_down",
      "shotType": "extreme_wide|wide|medium|close_up|extreme_close_up|overhead|dutch_angle",
      "duration": 5,
      "mood": "energetic|calm|dramatic|playful|mysterious|inspirational",
      "characterNote": "Nhân vật nên xuất hiện/hành động như thế nào trong cảnh này (bằng Tiếng Việt)"
    }
  ]
}`;

    const userMessage = `Tạo kịch bản video ${genre} về chủ đề: "${prompt}"
    
Yêu cầu cụ thể:
- Đúng số lượng cảnh: ${sceneCount || 4} cảnh
- ${characterName ? `Nhân vật chính xuất hiện xuyên suốt: ${characterName}` : "Không có nhân vật cụ thể"}
- Phong cách chung: ${style || "hiện đại, điện ảnh"}
- Tỉ lệ khung hình đầu ra: ${aspectRatio || "9:16"}
- Hãy viết phần lời thoại ("script") bằng tiếng Việt lay động lòng người, lập luận sắc sảo, thuyết phục.
- Hãy viết phần mô tả hình ảnh ("videoPrompt") bằng TIẾNG ANH chuyên ngành điện ảnh (cinematic terms), mô tả cực kỳ chi tiết từ ánh sáng, tiêu cự lens f/1.8, độ phân giải 8k, phong cách render Unreal Engine 5 để video xuất ra đẹp như phim chiếu rạp.`;

    const raw = await chatCompletion({
      systemPrompt,
      userMessage,
      temperature: 0.8,
      maxTokens: 3000,
      jsonMode: true,
    });

    const parsed = parseAIJson(raw);
    return Response.json({ script: parsed });
  } catch (err) {
    console.error("Lỗi tạo kịch bản:", err);
    return Response.json(
      { error: err.message || "Tạo kịch bản thất bại" },
      { status: 500 },
    );
  }
}
