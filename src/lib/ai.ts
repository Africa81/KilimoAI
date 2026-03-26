import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function diagnoseCropDisease(imageBase64: string, language: 'en' | 'sw' = 'en') {
  const model = genAI.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: imageBase64.split(",")[1],
        },
      },
      {
        text: `You are an expert agricultural scientist. Analyze this crop leaf image. 
        Identify the disease, provide a confidence score (0-1), and suggest a treatment.
        Provide the response in JSON format with the following keys:
        name, confidence, treatment, swahiliName, swahiliTreatment.
        If no disease is found, indicate the plant is healthy.
        Language context: ${language === 'sw' ? 'Swahili' : 'English'}.`,
      },
    ],
    config: {
      responseMimeType: "application/json",
      tools: [{ googleSearch: {} }],
    }
  });

  const result = await model;
  return JSON.parse(result.text);
}

export async function getAdvisoryResponse(query: string, language: 'en' | 'sw' = 'en') {
  const model = genAI.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: query,
    config: {
      systemInstruction: `You are KilimoAI, a helpful agricultural assistant for smallholder farmers in East Africa. 
      Provide practical, low-cost, and sustainable advice. 
      Current language: ${language === 'sw' ? 'Swahili' : 'English'}.
      If the user asks in Swahili, respond in Swahili. If in English, respond in English.
      Keep advice localized to East African regions (Kenya, Tanzania, Uganda, Rwanda).
      Use Google Search to provide the most up-to-date information on pest outbreaks, weather patterns, and market prices in East Africa.`,
      tools: [{ googleSearch: {} }],
    },
  });

  const result = await model;
  return result.text;
}
