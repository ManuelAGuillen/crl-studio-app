'use server';

/**
 * @fileOverview A flow that generates SRL commands from a user's goal using the Gemini API.
 *
 * - generateSrlCommands - A function that generates SRL commands and explanations based on a user-provided goal.
 * - GenerateSrlCommandsInput - The input type for the generateSrlCommands function.
 * - GenerateSrlCommandsOutput - The return type for the generateSrlCommands function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSrlCommandsInputSchema = z.string().describe('The user goal for communicating with an AI assistant.');
export type GenerateSrlCommandsInput = z.infer<typeof GenerateSrlCommandsInputSchema>;

const GenerateSrlCommandsOutputSchema = z.object({
  srlCommands: z.string().describe('The generated SRL commands.'),
  explanation: z.string().describe('The explanation of how the commands improve AI communication.'),
});
export type GenerateSrlCommandsOutput = z.infer<typeof GenerateSrlCommandsOutputSchema>;

export async function generateSrlCommands(goal: GenerateSrlCommandsInput): Promise<GenerateSrlCommandsOutput> {
  return generateSrlCommandsFlow(goal);
}

const promptTemplate = `You are an SRL command designer.

Your task is to create SRL commands (^A, ^B, ^S, ^O, ^F, ^E, ^U, ^T) that make it easier and faster for a user to achieve their communication goal with an AI assistant.

The user’s goal:
"{{user_goal}}"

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
(1–3 lines about how these commands make communication with AI faster and more effective.)`;


const generateSrlCommandsFlow = ai.defineFlow(
  {
    name: 'generateSrlCommandsFlow',
    inputSchema: GenerateSrlCommandsInputSchema,
    outputSchema: GenerateSrlCommandsOutputSchema,
  },
  async (goal: string) => {
    const prompt = promptTemplate.replace('{{user_goal}}', goal);

    const result = await ai.generate({
      prompt: prompt,
      config: {
        safetySettings: [
          {
            category: 'HARM_CATEGORY_HATE_SPEECH',
            threshold: 'BLOCK_ONLY_HIGH',
          },
          {
            category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
            threshold: 'BLOCK_NONE',
          },
          {
            category: 'HARM_CATEGORY_HARASSMENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
          {
            category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
            threshold: 'BLOCK_LOW_AND_ABOVE',
          },
        ],
      },
    });
    
    const outputText = result.text;

    // Extract SRL Commands
    const srlCommandsMatch = outputText.match(/SRL Commands:\n([\s\S]*?)\n\nExplanation:/);
    const srlCommands = srlCommandsMatch ? srlCommandsMatch[1].trim() : '';

    // Extract Explanation
    const explanationMatch = outputText.match(/Explanation:\n([\s\S]*)/);
    const explanation = explanationMatch ? explanationMatch[1].trim() : '';

    return { srlCommands, explanation };
  }
);
