'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating AI prompts based on a user-provided theme or keyword.
 *
 * - generateAIPropmts - A function that takes a theme as input and returns a list of AI prompts.
 * - GenerateAIPropmtsInput - The input type for the generateAIPropmts function.
 * - GenerateAIPropmtsOutput - The return type for the generateAIPropmts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { ModelReference } from 'genkit/ai';

const GenerateAIPropmtsInputSchema = z.object({
  theme: z.string().describe('The theme or keyword to generate prompts for.'),
  apiKey: z.string().optional().describe('The user-provided API key for the Google AI model.'),
});
export type GenerateAIPropmtsInput = z.infer<typeof GenerateAIPropmtsInputSchema>;

const GenerateAIPropmtsOutputSchema = z.object({
  prompts: z.array(z.string()).describe('An array of AI prompts generated based on the theme.'),
});
export type GenerateAIPropmtsOutput = z.infer<typeof GenerateAIPropmtsOutputSchema>;

export async function generateAIPropmts(input: GenerateAIPropmtsInput): Promise<GenerateAIPropmtsOutput> {
  return generateAIPropmtsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAIPropmtsPrompt',
  input: {schema: z.object({ theme: z.string() })},
  output: {schema: GenerateAIPropmtsOutputSchema},
  prompt: `You are an AI prompt generator. Generate a list of diverse AI prompts based on the following theme or keyword:\n\nTheme: {{{theme}}}\n\nPrompts:`, //Crucially, the prompt string MUST be formatted using Handlebars syntax.
});

const generateAIPropmtsFlow = ai.defineFlow(
  {
    name: 'generateAIPropmtsFlow',
    inputSchema: GenerateAIPropmtsInputSchema,
    outputSchema: GenerateAIPropmtsOutputSchema,
  },
  async input => {
    const { theme, apiKey } = input;
    const model: ModelReference<any> = apiKey
      ? googleAI({ apiKey }).models['gemini-2.5-flash']
      : 'googleai/gemini-2.5-flash';
    const {output} = await ai.generate({ model, prompt, input: { theme }});
    return output!;
  }
);
