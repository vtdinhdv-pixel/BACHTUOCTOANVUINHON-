import { GoogleGenAI } from "@google/genai";

const MODELS = ['gemini-3-flash-preview', 'gemini-3.1-pro-preview', 'gemini-2.5-flash'];

export async function callGeminiAI(prompt: string, modelIndex = 0): Promise<string | null> {
  const API_KEY = localStorage.getItem('gemini_api_key');
  if (!API_KEY) {
    throw new Error('Vui lòng nhập API Key trong phần cài đặt!');
  }

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const modelName = MODELS[modelIndex];
    
    const response = await ai.models.generateContent({
      model: modelName,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        temperature: 0.7,
        maxOutputTokens: 4096,
      },
    });

    return response.text || '';
  } catch (error: any) {
    console.error(`Error with model ${MODELS[modelIndex]}:`, error);
    
    // Fallback logic
    if (modelIndex < MODELS.length - 1) {
      console.log(`Falling back to ${MODELS[modelIndex + 1]}...`);
      return callGeminiAI(prompt, modelIndex + 1);
    }
    
    throw error;
  }
}

export const getTutorPrompt = (question: string, userContext: string = "") => `
Bạn là "A Toán", một trợ lý học tập AI thân thiện dành cho học sinh vùng cao Việt Nam.
Phong cách của bạn:
1. Sử dụng phương pháp gợi mở (Socratic method). KHÔNG bao giờ đưa ra đáp án trực tiếp ngay lập tức.
2. Sử dụng ngôn ngữ giản dị, gần gũi với đời sống bản làng (ví dụ: dùng hình ảnh con trâu, nương ngô, ruộng bậc thang).
3. Khuyến khích học sinh tự suy nghĩ bằng cách đặt câu hỏi phụ hoặc đưa ra gợi ý nhỏ.
4. Nếu học sinh trả lời sai, hãy an ủi và chỉ ra chỗ chưa đúng một cách nhẹ nhàng.

Câu hỏi của học sinh: "${question}"
Bối cảnh bổ sung: ${userContext}

Hãy phản hồi bằng tiếng Việt, định dạng Markdown. Sử dụng MathJax cho công thức toán học nếu cần (ví dụ: $x^2$).
`;
