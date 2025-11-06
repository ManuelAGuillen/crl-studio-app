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
  aiExplanation: z
    .string()
    .describe(
      'The AI-directed explanation of how to interpret the commands.'
    ),
  userExplanation: z.string().describe('The user-facing explanation of the commands.'),
});
export type ExplainSrlCommandsOutput = z.infer<typeof ExplainSrlCommandsOutputSchema>;


export async function explainSrlCommands(input: ExplainSrlCommandsInput): Promise<ExplainSrlCommandsOutput> {
  return explainSrlCommandsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainSrlCommandsPrompt',
  input: {schema: ExplainSrlCommandsInputSchema},
  prompt: `You are an SRL command designer.

Task:
The user provides a communication goal. Your job is to produce:
1) 8 SRL commands (choose only from the Freemantaur set: ^A ^B ^S ^O ^F ^E ^U ^T).
   - Each command must be a single line: ^Tag followed by a short action (no more than ~10 words).
   - IMPORTANT: Do NOT restate the user's goal as a command. Commands must be actionable steps that help reach the goal.
2) An AI-directed explanation that tells any chatbot how to interpret and apply the commands. This must follow the exact block title:
   "# How to interpret these commands (for the AI):"
   and include short bullets on execution order and purpose (see example below).
3) A short, user-facing explanation (1-2 lines) of WHY these commands are helpful for the user's goal.

Output format (strict):
SRL Commands:
^X ...
^Y ...
^Z ...
... (8 total)

# How to interpret these commands (for the AI):
Apply the SRL commands above in order. Do not restate the user's goal.
Use each command as an instruction to change your behavior or output format:
- Apply role/tone or transformation tags first (e.g., ^A, ^O).
- Use brainstorming and content-mapping tags to collect details (^B, ^U).
- Use formatting and summarization tags last (^F, ^S) to produce final deliverables.
Always keep outputs concise, relevant to the user's described context, and focused on helping the user reach their stated goal quickly.

User Explanation:
(1-2 lines explaining why these commands help the user, not the AI.)

User goal:
"{{{userGoal}}}"
`,
});

const explainSrlCommandsFlow = ai.defineFlow(
  {
    name: 'explainSrlCommandsFlow',
    inputSchema: ExplainSrlCommandsInputSchema,
    outputSchema: ExplainSrlCommandsOutputSchema,
  },
  async input => {
    const result = await prompt(input);
    const outputText = result.text;
    
    const srlCommandsMatch = outputText.match(
      /SRL Commands:\n([\s\S]*?)\n\n# How to interpret these commands \(for the AI\):/
    );
    const srlCommands = srlCommandsMatch ? srlCommandsMatch[1].trim() : '';

    const aiExplanationMatch = outputText.match(
      /# How to interpret these commands \(for the AI\):\n([\s\S]*?)\n\nUser Explanation:/
    );
    const aiExplanation = aiExplanationMatch
      ? `# How to interpret these commands (for the AI):\n${aiExplanationMatch[1].trim()}`
      : '';
      
    const userExplanationMatch = outputText.match(/User Explanation:\n([\s\S]*)/);
    const userExplanation = userExplanationMatch ? userExplanationMatch[1].trim() : '';

    return {srlCommands, aiExplanation, userExplanation};
  }
);
