'use server';

/**
 * @fileOverview A flow for explaining generated SRL commands.
 *
 * - explainSrlCommands - A function that takes a user goal and generates SRL commands with explanations.
 * - ExplainSrlCommandsInput - The input type for the explainSrlCommands function.
 * - ExplainSrlCommandsOutput - The return type for the explainSrlCommands function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainSrlCommandsInputSchema = z.object({
  userGoal: z
    .string()
    .describe('The user-provided goal for AI communication.'),
});
export type ExplainSrlCommandsInput = z.infer<typeof ExplainSrlCommandsInputSchema>;

const ExplainSrlCommandsOutputSchema = z.object({
  srlCommands: z.string().describe('The generated SRL commands.'),
  explanation: z.string().describe('The explanation of how the commands improve AI communication.'),
});
export type ExplainSrlCommandsOutput = z.infer<typeof ExplainSrlCommandsOutputSchema>;

export async function explainSrlCommands(input: ExplainSrlCommandsInput): Promise<ExplainSrlCommandsOutput> {
  return explainSrlCommandsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainSrlCommandsPrompt',
  input: {schema: ExplainSrlCommandsInputSchema},
  output: {schema: ExplainSrlCommandsOutputSchema},
  prompt: `You are an SRL command designer.
The user will describe their goal when interacting with an AI assistant (like ChatGPT, Gemini, Llama, or DeepSeek).

Your task:
1. Understand their goal.
2. Choose up to 8 SRL commands from this set:
   ^A Act
   ^B Brainstorm
   ^S Summarize
   ^O Optimize
   ^F Format
   ^E Explain
   ^U Use Case
   ^T Template
3. Write each command on its own line, using the SRL syntax (^Command plus short description).
4. After listing the commands, include a brief human-readable explanation of how these commands will improve AI communication.

Output format:
SRL Commands:
^A ...
^O ...
^F ...

Explanation:
(2–3 lines on how these commands help the user communicate more effectively.)

User Goal: {{{userGoal}}} `,
});

const explainSrlCommandsFlow = ai.defineFlow(
  {
    name: 'explainSrlCommandsFlow',
    inputSchema: ExplainSrlCommandsInputSchema,
    outputSchema: ExplainSrlCommandsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
