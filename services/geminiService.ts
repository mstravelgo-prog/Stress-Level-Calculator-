import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { Question, GeneratedImage } from "../types";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const questionGenerationModel = 'gemini-2.5-flash';
const analysisModel = 'gemini-2.5-flash';
const imageGenerationModel = 'imagen-4.0-generate-001';
const imageEditModel = 'gemini-2.5-flash-image';

export async function generateQuizQuestions(): Promise<Question[]> {
  try {
    const response = await ai.models.generateContent({
      model: questionGenerationModel,
      contents: "Generate 7 unique multiple-choice questions for a school student up to 10th grade to gauge their stress level. The questions should be simple and relatable, covering topics like homework, sleep, friends, and feelings. Each question must have 4 options: 'Never', 'Sometimes', 'Often', and 'Always'. Assign a stress score to each option: 'Never' should be 0, 'Sometimes' 1, 'Often' 2, and 'Always' 3. Return the output in the specified JSON schema.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              questionText: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    score: { type: Type.INTEGER },
                  },
                },
              },
            },
          },
        },
      },
    });

    const jsonString = response.text.trim();
    const questions = JSON.parse(jsonString);
    if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error("Generated content is not a valid question array.");
    }
    return questions;
  } catch (error) {
    console.error("Error generating quiz questions:", error);
    throw new Error("Failed to generate quiz from Gemini API.");
  }
}

export async function analyzeStress(questions: Question[], answers: number[]): Promise<string> {
    const userResponses = questions.map((q, i) => {
        return `Question: "${q.questionText}" - Answer: "${q.options[answers[i]].text}"`;
    }).join('\n');

    const prompt = `You are a friendly and supportive school counselor. A student up to 10th grade has just completed a stress quiz. Here are the questions and their answers:\n${userResponses}\n\nBased on these answers, provide a gentle, encouraging analysis of their potential stress points. Offer 3-4 simple, actionable, and positive coping strategies. Keep the tone very positive and avoid alarming language. Address the student directly as 'you'. Structure your response with a brief summary followed by a bulleted list of tips.`;

    try {
        const response = await ai.models.generateContent({
            model: analysisModel,
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error analyzing stress:", error);
        throw new Error("Failed to analyze stress from Gemini API.");
    }
}

export async function generateStressImage(stressLevel: number): Promise<GeneratedImage> {
    let promptDescriptor = "happy and relaxed, joyful expression";
    if (stressLevel >= 30 && stressLevel < 70) {
        promptDescriptor = "looking a bit concerned and thoughtful";
    } else if (stressLevel >= 70) {
        promptDescriptor = "looking very stressed and overwhelmed with books";
    }

    const prompt = `A cute, vibrant cartoon school student character, ${promptDescriptor}. Simple, cheerful background, friendly art style.`;

    try {
        const response = await ai.models.generateImages({
            model: imageGenerationModel,
            prompt: prompt,
            config: {
                numberOfImages: 1,
                aspectRatio: '1:1',
                outputMimeType: 'image/png',
            },
        });

        if (!response.generatedImages || response.generatedImages.length === 0) {
            throw new Error("API did not return any images.");
        }
        
        const imageData = response.generatedImages[0].image;
        return { url: imageData.imageBytes, mimeType: 'image/png' };

    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate image from Gemini API.");
    }
}


export async function editImage(base64Image: string, mimeType: string, prompt: string): Promise<GeneratedImage> {
    try {
        const response = await ai.models.generateContent({
            model: imageEditModel,
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64Image,
                            mimeType: mimeType,
                        },
                    },
                    { text: prompt },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });
        
        const part = response.candidates?.[0]?.content?.parts?.[0];
        if (part?.inlineData) {
            return { url: part.inlineData.data, mimeType: part.inlineData.mimeType };
        }
        
        throw new Error("No image data found in the edited response.");

    } catch (error) {
        console.error("Error editing image:", error);
        throw new Error("Failed to edit image from Gemini API.");
    }
}