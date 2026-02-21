
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import { QuizQuestion, SolvedProblem, BookNotes, ChapterNotes } from "../types.ts";

export const getApiKey = () => {
  let apiKey = process.env.API_KEY;
  
  // Check for custom API key in local storage
  try {
    const userData = localStorage.getItem('edumind_user');
    if (userData) {
      const user = JSON.parse(userData);
      if (user.settings?.customApiKey) {
        apiKey = user.settings.customApiKey;
      }
    }
  } catch (e) {
    console.error("Error reading custom API key:", e);
  }

  return apiKey || '';
};

const getAIClient = () => {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.error("CRITICAL: Gemini API Key is missing. The app will not function without it.");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Maps complex API errors to user-friendly messages for the Free Tier
 */
const handleApiError = (error: any) => {
  console.error("Detailed API Error:", error);
  
  // Extract error message or status
  const status = error?.status;
  const rawMessage = error?.message || "";
  const message = rawMessage.toLowerCase();

  if (status === 429 || message.includes("429") || message.includes("quota")) {
    return "The Free Tier limit has been reached. Please wait 60 seconds and try again.";
  }
  if (status === 401 || status === 403 || message.includes("key") || message.includes("unauthorized")) {
    return "API Key Error: Please check your key in the Railway Environment Variables.";
  }
  if (message.includes("network") || message.includes("fetch")) {
    return "Network signal lost. Check your internet connection.";
  }
  
  // Return the specific error message if available, otherwise a helpful fallback
  return rawMessage || "The AI encountered an unexpected coordinate. Please try re-sending.";
};

export const geminiService = {
  async multiModalChat(
    message: string, 
    history: { role: 'user' | 'model', content: string }[],
    attachment?: { mimeType: string; data: string } | { textContext: string }
  ): Promise<string> {
    const ai = getAIClient();
    
    let systemInstruction = "You are Learndora, an expert AI Educational Assistant. You help students navigate complex topics. Use LaTeX for math.";
    const parts: any[] = [{ text: message }];

    if (attachment) {
      if ('data' in attachment) {
        parts.push({
          inlineData: {
            mimeType: attachment.mimeType,
            data: attachment.data
          }
        });
      } else if ('textContext' in attachment) {
        systemInstruction += `\n\nCONTEXT:\n${attachment.textContext.slice(0, 30000)}`;
      }
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          ...history.map(h => ({ 
            role: h.role === 'user' ? 'user' : 'model', 
            parts: [{ text: h.content }] 
          })),
          { role: 'user', parts }
        ],
        config: { 
          systemInstruction, 
          temperature: 0.7 
        }
      });

      return response.text || "No response received from the model.";
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async generateSpeech(text: string): Promise<string> {
    const ai = getAIClient();
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) throw new Error("Audio generation failed.");
      return base64Audio;
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async generateFullBookNotes(bookText: string, bookTitle: string, userId: string, docId: string): Promise<BookNotes> {
    const ai = getAIClient();
    const prompt = `Analyze this textbook and generate study guides: ${bookText.slice(0, 30000)}`;
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              bookTitle: { type: Type.STRING },
              chapters: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    chapterTitle: { type: Type.STRING },
                    summary: { type: Type.ARRAY, items: { type: Type.STRING } },
                    detailedNotes: { type: Type.STRING },
                    keyConcepts: { type: Type.ARRAY, items: { type: Type.STRING } },
                    revisionPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                    examTopics: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["chapterTitle", "summary", "detailedNotes", "keyConcepts", "revisionPoints", "examTopics"]
                }
              }
            },
            required: ["bookTitle", "chapters"]
          }
        }
      });

      const result = JSON.parse(response.text.trim());
      return {
        id: crypto.randomUUID(),
        userId,
        docId,
        bookTitle: result.bookTitle || bookTitle,
        chapters: result.chapters,
        generatedDate: new Date().toISOString()
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async solveProblemFromImage(base64Image: string, userId: string): Promise<SolvedProblem> {
    const ai = getAIClient();
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: {
          parts: [
            { text: "Solve this problem step by step with LaTeX." },
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image.split(',')[1] || base64Image,
              },
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subject: { type: Type.STRING, enum: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Other'] },
              extractedText: { type: Type.STRING },
              givenData: { type: Type.STRING },
              steps: { type: Type.ARRAY, items: { type: Type.STRING } },
              finalAnswer: { type: Type.STRING },
              solution: { type: Type.STRING }
            },
            required: ['subject', 'extractedText', 'givenData', 'steps', 'finalAnswer', 'solution']
          },
        },
      });

      const result = JSON.parse(response.text.trim());
      return {
        id: crypto.randomUUID(),
        userId,
        timestamp: new Date().toISOString(),
        imageUrl: base64Image,
        ...result
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async generateSummary(docText: string): Promise<string> {
    const ai = getAIClient();
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Summarize this: ${docText.slice(0, 30000)}`,
        config: { systemInstruction: "Learndora summary expert." }
      });
      return response.text || "Summary failed.";
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  async generateQuiz(docText: string): Promise<QuizQuestion[]> {
    const ai = getAIClient();
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Create 5 MCQ: ${docText.slice(0, 30000)}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswer: { type: Type.STRING },
                explanation: { type: Type.STRING }
              },
              required: ["question", "options", "correctAnswer", "explanation"]
            }
          }
        }
      });
      return JSON.parse(response.text.trim());
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  }
};
