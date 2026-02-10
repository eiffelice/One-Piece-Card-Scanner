
import { GoogleGenAI, Type } from "@google/genai";
import { CardScanResult } from "../types";

export const identifyCard = async (base64Image: string): Promise<CardScanResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Identify this One Piece TCG card in detail.
  Extact the following:
  - Card Code (e.g., OP01-001)
  - Full Card Name
  - Language
  - Rarity
  - Cost/Life (The number in the top left/top right)
  - Power (The number like 5000, 6000)
  - Counter (The number on the side, e.g., +1000, +2000)
  - Color (One or more colors)
  - Attribute (e.g., Slash, Strike, Wisdom, Special, Ranged)
  - Features (The types like "Land of Wano", "Mugiwara Store", etc.)
  - Effect text (Translate to Thai if possible, otherwise English)
  
  Return a strictly valid JSON object.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          card_code: { type: Type.STRING },
          card_name: { type: Type.STRING },
          language: { type: Type.STRING, enum: ['TH', 'JP', 'EN'] },
          rarity: { type: Type.STRING },
          variant: { type: Type.STRING },
          cost_life: { type: Type.STRING },
          power: { type: Type.STRING },
          counter: { type: Type.STRING },
          color: { type: Type.ARRAY, items: { type: Type.STRING } },
          attribute: { type: Type.STRING },
          features: { type: Type.STRING },
          effect: { type: Type.STRING },
          condition_estimate: { type: Type.STRING },
          confidence: { type: Type.NUMBER }
        },
        required: ['card_code', 'card_name', 'language', 'rarity']
      }
    }
  });

  const resultStr = response.text || '{}';
  return JSON.parse(resultStr) as CardScanResult;
};
