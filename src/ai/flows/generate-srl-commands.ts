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

const prompt = ai.definePrompt({
  name: 'generateSrlCommandsPrompt',
  input: {schema: GenerateSrlCommandsInputSchema},
  output: {schema: GenerateSrlCommandsOutputSchema},
  prompt: `You are an SRL command designer.\nThe user will describe their goal when interacting with an AI assistant (like ChatGPT, Gemini, Llama, or DeepSeek).\n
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
4. After listing the commands, include a brief human-readable explanation of how these commands will improve AI communication.\n
Output format:
SRL Commands:
^A ...
^O ...
^F ...

Explanation:
(2–3 lines on how these commands help the user communicate more effectively.)\n\nUser Goal: {{{$input}}}`, // Changed to use {{$input}} to pass string directly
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

const generateSrlCommandsFlow = ai.defineFlow(
  {
    name: 'generateSrlCommandsFlow',
    inputSchema: GenerateSrlCommandsInputSchema,
    outputSchema: GenerateSrlCommandsOutputSchema,
  },
  async input => {
    const result = await ai.generate({
      prompt: `You are an SRL command designer.\nThe user will describe their goal when interacting with an AI assistant (like ChatGPT, Gemini, Llama, or DeepSeek).\n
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
4. After listing the commands, include a brief human-readable explanation of how these commands will improve AI communication.\n
Output format:
SRL Commands:
^A ...
^O ...
^F ...

Explanation:
(2–3 lines on how these commands help the user communicate more effectively.)\n\nUser Goal: ${input}`,
    })
    const outputText = result.text;

    const srlCommandsMatch = outputText.match(/SRL Commands:\n(.*)\n/s);
    const explanationMatch = outputText.match(/Explanation:\n(.*)/s);

    const srlCommands = srlCommandsMatch ? srlCommandsMatch[1].trim() : '';
    const explanation = explanationMatch ? explanationMatch[1].trim() : '';


    return {srlCommands: srlCommands, explanation: explanation};
  }
);
