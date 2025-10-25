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

const RefineGeneratedPromptsInputSchema = z.object({
  prompt: z.string().describe('The AI prompt to refine.'),
  feedback: z.string().describe('User feedback on the prompt, including desired changes.'),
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
  input: {schema: RefineGeneratedPromptsInputSchema},
  output: {schema: RefineGeneratedPromptsOutputSchema},
  prompt: `You are an AI prompt refinement expert. A user has provided an initial AI prompt and feedback on how to improve it.

  Initial Prompt: {{{prompt}}}
  Feedback: {{{feedback}}}

  Based on the feedback, refine the prompt to better meet the user's needs. Ensure the refined prompt is clear, specific, and actionable.

  Refined Prompt:`, // Removed the type declaration to allow the model to generate the refined prompt freely.
});

const refineGeneratedPromptsFlow = ai.defineFlow(
  {
    name: 'refineGeneratedPromptsFlow',
    inputSchema: RefineGeneratedPromptsInputSchema,
    outputSchema: RefineGeneratedPromptsOutputSchema,
  },
  async input => {
    const {output} = await refineGeneratedPromptsPrompt(input);
    return output!;
  }
);
