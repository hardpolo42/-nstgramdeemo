import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    videoAnalysis: {
      type: Type.STRING,
      description: "A detailed analysis of what happens in the video frame by frame or overall theme.",
    },
    viralHook: {
      type: Type.STRING,
      description: "A short, punchy sentence (under 3 seconds reading time) to use as a text overlay or intro. MUST be in Turkish.",
    },
    captions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 different engaging caption options for Instagram Reels (Turkish).",
    },
    hashtags: {
      type: Type.OBJECT,
      properties: {
        popular: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "High volume, trending hashtags related to the content.",
        },
        niche: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Specific community hashtags.",
        },
        specific: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Descriptive hashtags about the specific video content.",
        },
      },
      required: ["popular", "niche", "specific"],
    },
    targetAudience: {
      type: Type.STRING,
      description: "Description of the ideal audience for this content.",
    },
    musicRecommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 specific trending song names or audio types that would fit this video vibe.",
    },
    simulatedComments: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, enum: ['hater', 'fan', 'question'] },
          comment: { type: Type.STRING, description: "A likely user comment in Turkish" },
          reply: { type: Type.STRING, description: "A witty or strategic reply to boost engagement in Turkish" }
        },
        required: ["type", "comment", "reply"]
      },
      description: "Simulate 3 types of comments (Hater, Fan, Question) and provide viral replies.",
    },
    storyStrategy: {
      type: Type.STRING,
      description: "A tactic to share this reel on Instagram Stories to maximize click-through rate (e.g. using stickers, hiding part of video).",
    },
    coverArtDescription: {
      type: Type.STRING,
      description: "A highly visual, detailed prompt to generate a high-CTR cover image for this reel. Describe lighting, text overlay, and subject.",
    }
  },
  required: ["videoAnalysis", "viralHook", "captions", "hashtags", "targetAudience", "musicRecommendations", "simulatedComments", "storyStrategy", "coverArtDescription"],
};

/**
 * Converts a File object to a Base64 string.
 */
const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result as string;
      const base64Content = base64Data.split(',')[1];
      resolve({
        inlineData: {
          data: base64Content,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeReel = async (file: File, urlContext: string = ""): Promise<AnalysisResult> => {
  try {
    const videoPart = await fileToGenerativePart(file);
    
    // We use gemini-2.5-flash-latest for efficient video understanding
    const modelId = "gemini-2.5-flash-latest";

    const prompt = `
      Sen @konflix.tv Instagram hesabı için uzman bir Sosyal Medya Yöneticisisin.
      
      GÖREV:
      Ekteki videoyu saniye saniye analiz et ve viral olma potansiyelini artıracak bir strateji oluştur.
      
      BAĞLAM:
      - Hesap: @konflix.tv
      - Hedef: Keşfet'e düşmek (Viral olmak)
      - Dil: Türkçe
      - URL Bağlamı: ${urlContext}
      
      Lütfen aşağıdaki JSON formatına uygun çıktı üret:
      1. Video Analizi: Videoda ne olduğunu detaylı anlat.
      2. Viral Kanca: İlk 3 saniyede izleyiciyi tutacak vurucu bir cümle.
      3. Açıklamalar: Etkileşimi artıracak, samimi ve profesyonel 3 adet açıklama (caption).
      4. Hashtag Stratejisi: Popüler, Niş ve İçerik Odaklı.
      5. Hedef Kitle: Kime hitap ediyor.
      6. Müzik Önerileri: Videonun moduna uygun 3 adet şarkı veya ses önerisi.
      7. Etkileşim Başlatıcılar: Gelebilecek 3 farklı yorum türü (Hater, Fan, Soru) ve bunlara verilecek zekice cevaplar.
      8. Story Stratejisi: Bu Reels'ı story'de paylaşırken tıklanmayı artıracak bir taktik.
      9. Kapak Görseli Tarifi: Tıklanma oranını artıracak bir kapak görseli için İngilizce prompt (AI image generator için).
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [videoPart, { text: prompt }],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.4,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Error analyzing video:", error);
    throw error;
  }
};

export const generateCoverImage = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Generate a high quality, youtube thumbnail style image based on this description. Make it high contrast, vibrant and eye catching: ${prompt}`,
          },
        ],
      },
      config: {
        // Image generation doesn't use standard config for resolution in flash-image generally, 
        // but we can try to guide it via prompt.
      }
    });

    // Extract image from response
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("Error generating cover image:", error);
    throw error;
  }
};