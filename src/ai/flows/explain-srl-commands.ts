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

Your task is to create SRL commands (^A, ^B, ^S, ^O, ^F, ^E, ^U, ^T) that make it easier and faster for a user to achieve their communication goal with an AI assistant.

The user’s goal:
"{{{userGoal}}}"

IMPORTANT:
- Do NOT restate or rephrase the goal as a command.
- DO create commands that help the user **reach** the goal more efficiently.
- Focus on actions, structure, and clarity that improve the AI's output for that goal.
- Choose 3–5 commands that enhance thinking, formatting, or creativity — not the goal itself.
- Always include a short explanation of *how* these commands support the goal.

Example:
Goal: “Write better Upwork cover letters to bid on projects.”
✅ GOOD commands:
^O Optimize tone and clarity for client engagement  
^F Format letter in greeting, value pitch, and closing  
^B Brainstorm relevant experience and results to include  
^S Summarize the proposal in one impactful paragraph

❌ BAD commands:
^A Act as an Upwork cover letter writer  ← (This only repeats the goal)

Output format:
SRL Commands:
^O ...
^F ...
^B ...
^S ...

Explanation:
(1–3 lines about how these commands make communication with AI faster and more effective.)`,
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
