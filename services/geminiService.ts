import { GoogleGenAI } from "@google/genai";

// Initialize Gemini Client
// NOTE: In a real production app, never expose keys on client.
// This is for demonstration using the provided environment variable pattern.
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Converts a Blob to a Base64 string compatible with Gemini API.
 */
const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

/**
 * Analyzes audio: Transcribes it and provides a short 3-5 word summary/title.
 */
export const analyzeVoiceNote = async (audioBlob: Blob): Promise<{ transcription: string; summary: string }> => {
  const ai = getClient();
  if (!ai) return { transcription: "Error: API Key missing", summary: "Error" };

  try {
    const base64Audio = await blobToBase64(audioBlob);

    const modelId = "gemini-2.5-flash"; // Capable of multimodal understanding

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: audioBlob.type || "audio/webm",
              data: base64Audio
            }
          },
          {
            text: `Please perform two tasks:
            1. Transcribe this audio exactly as spoken in the original language (likely Spanish).
            2. Provide a very short, catchy title (3-5 words max) summarizing the vibe or content.
            
            Return the result in JSON format with keys: "transcription" and "summary".`
          }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    const textResponse = response.text;
    if (!textResponse) throw new Error("No response from AI");

    const result = JSON.parse(textResponse);
    return {
      transcription: result.transcription || "No se pudo transcribir.",
      summary: result.summary || "Nota de voz"
    };

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return {
      transcription: "No disponible (Error de análisis).",
      summary: "Nota de voz"
    };
  }
};