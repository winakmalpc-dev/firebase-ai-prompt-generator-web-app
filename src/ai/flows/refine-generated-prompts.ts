'use server';

/**
 * @fileOverview A flow to refine generated AI prompts based on user feedback.
 *
 * - refineGeneratedPrompts - A function that refines a given AI prompt.
 * - RefineGeneratedPromptsInput - The input type for the refineGeneratedPrompts function.
 * - RefineGeneratedPromptsOutput - The return type for the refineGeneratedPrompts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { ModelReference } from 'genkit/ai';

const RefineGeneratedPromptsInputSchema = z.object({
  prompt: z.string().describe('The AI prompt to refine.'),
  feedback: z.string().describe('User feedback on the prompt, including desired changes.'),
  apiKey: z.string().optional().describe('The user-provided API key for the Google AI model.'),
});
export type RefineGeneratedPromptsInput = z.infer<typeof RefineGeneratedPromptsInputSchema>;

const RefineGeneratedPromptsOutputSchema = z.object({
  refinedPrompt: z.string().describe('The refined AI prompt based on user feedback.'),
});
export type RefineGeneratedPromptsOutput = z.infer<typeof RefineGeneratedPromptsOutputSchema>;

export async function refineGeneratedPrompts(input: RefineGeneratedPromptsInput): Promise<RefineGeneratedPromptsOutput> {
  return refineGeneratedPromptsFlow(input);
}

const refineGeneratedPromptsPrompt = ai.definePrompt({
  name: 'refineGeneratedPromptsPrompt',
  input: {schema: z.object({ prompt: z.string(), feedback: z.string()})},
  output: {schema: RefineGeneratedPromptsOutputSchema},
  prompt: `You are an AI prompt refinement expert. A user has provided an initial AI prompt and feedback on how to improve it.

  Initial Prompt: {{{prompt}}}
  Feedback: {{{feedback}}}

  Based on the feedback, refine the prompt to better meet the user's needs. Ensure the refined prompt is clear, specific, and actionable.

  Refined Prompt:`,
});

const refineGeneratedPromptsFlow = ai.defineFlow(
  {
    name: 'refineGeneratedPromptsFlow',
    inputSchema: RefineGeneratedPromptsInputSchema,
    outputSchema: RefineGeneratedPromptsOutputSchema,
  },
  async input => {
    const { prompt, feedback, apiKey } = input;
     const model: ModelReference<any> = apiKey
      ? googleAI({ apiKey }).models['gemini-2.5-flash']
      : 'googleai/gemini-2.5-flash';
    const {output} = await ai.generate({
      model,
      prompt: refineGeneratedPromptsPrompt,
      input: { prompt, feedback },
    });
    return output!;
  }
);
