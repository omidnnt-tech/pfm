import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateAIResponse = async (
  prompt: string, 
  history: { role: string, parts: string[] }[] = []
): Promise<string> => {
  if (!apiKey) {
    return "کلید API یافت نشد. لطفاً تنظیمات را بررسی کنید.";
  }

  try {
    const model = 'gemini-2.5-flash';
    
    // Construct prompt with history context lightly
    const systemInstruction = `شما یک دستیار آموزشی هوشمند در پلتفرم آنلاین "PFM" هستید. 
    مخاطب شما دانش‌آموزان و معلمان فارسی‌زبان هستند.
    پاسخ‌های کوتاه، دقیق، محترمانه و آموزشی بدهید.
    اگر سوال درسی پرسیدند، با مثال توضیح دهید.`;

    const response = await ai.models.generateContent({
      model: model,
      contents: [
        { role: 'user', parts: [{ text: systemInstruction }] },
        ...history.map(h => ({
            role: h.role === 'user' ? 'user' : 'model',
            parts: [{ text: h.parts[0] }]
        })),
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Disable for speed in chat
      }
    });

    return response.text || "متاسفانه پاسخی دریافت نشد.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "خطایی در ارتباط با هوش مصنوعی رخ داد.";
  }
};