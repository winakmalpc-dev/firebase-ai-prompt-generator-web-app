'use server';

import { generateAIPropmts } from "@/ai/flows/generate-ai-prompts";
import { refineGeneratedPrompts } from "@/ai/flows/refine-generated-prompts";
import { z } from "zod";

const generateSchema = z.object({
  theme: z.string().min(1, "Theme cannot be empty."),
  apiKey: z.string().optional(),
});

export async function generatePromptsAction(input: { theme: string, apiKey?: string }): Promise<{ prompts?: string[], error?: string }> {
  const parsed = generateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.errors.map(e => e.message).join(", ") };
  }

  try {
    const result = await generateAIPropmts(parsed.data);
    // Ensure the output is an array of strings
    if (!result || !Array.isArray(result.prompts)) {
      return { error: "Received invalid data from AI. Please try again."};
    }
    return { prompts: result.prompts };
  } catch (error) {
    console.error("Error in generatePromptsAction:", error);
    const message = error instanceof Error ? error.message : "An unknown error occurred.";
    if (message.includes('API key not valid')) {
        return { error: "Your API key is not valid. Please check it and try again." };
    }
    return { error: "Failed to generate prompts due to a server error. Please try again later." };
  }
}

const refineSchema = z.object({
    prompt: z.string().min(1, "Prompt cannot be empty."),
    feedback: z.string().min(1, "Feedback cannot be empty."),
    apiKey: z.string().optional(),
});

export async function refinePromptAction(input: { prompt:string, feedback: string, apiKey?: string }): Promise<{ refinedPrompt?: string, error?: string }> {
    const parsed = refineSchema.safeParse(input);
    if (!parsed.success) {
        return { error: parsed.error.errors.map(e => e.message).join(", ") };
    }

    try {
        const result = await refineGeneratedPrompts(parsed.data);
         if (!result || typeof result.refinedPrompt !== 'string') {
            return { error: "Received invalid data from AI during refinement. Please try again."};
        }
        return { refinedPrompt: result.refinedPrompt };
    } catch (error) {
        console.error("Error in refinePromptAction:", error);
        const message = error instanceof Error ? error.message : "An unknown error occurred.";
        if (message.includes('API key not valid')) {
            return { error: "Your API key is not valid. Please check it and try again." };
        }
        return { error: "Failed to refine prompt due to a server error. Please try again later." };
    }
}
