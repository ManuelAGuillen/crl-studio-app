'use server';

/**
 * @fileOverview A flow that generates CRL commands from a user's goal using the Gemini API.
 *
 * - generateCrlCommands - A function that generates CRL commands and explanations based on a user-provided goal.
 * - GenerateCrlCommandsInput - The input type for the generateCrlCommands function.
 * - GenerateCrlCommandsOutput - The return type for the generateCrlCommands function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCrlCommandsInputSchema = z
  .string()
  .describe('The user goal for communicating with an AI assistant.');
export type GenerateCrlCommandsInput = z.infer<
  typeof GenerateCrlCommandsInputSchema
>;

const GenerateCrlCommandsOutputSchema = z.object({
  crlCommands: z.string().describe('The generated CRL commands.'),
  aiExplanation: z
    .string()
    .describe(
      'The AI-directed explanation of how to interpret the commands.'
    ),
  userExplanation: z.string().describe('The user-facing explanation of the commands.'),
  recommendedModel: z.string().describe('The recommended AI model for the goal.'),
  reason: z.string().describe('The reason for the model recommendation.'),
});
export type GenerateCrlCommandsOutput = z.infer<
  typeof GenerateCrlCommandsOutputSchema
>;

export async function generateCrlCommands(
  goal: GenerateCrlCommandsInput
): Promise<GenerateCrlCommandsOutput> {
  return generateCrlCommandsFlow(goal);
}

const promptTemplate = `You are an CRL command designer.

Task:
The user provides a communication goal. Your job is to produce:
1) 8 CRL commands (choose only from the Freemantaur set: ^A ^B ^S ^O ^F ^E ^U ^T).
   - Each command must be a single line: ^Tag followed by a short action (no more than ~10 words).
   - IMPORTANT: Do NOT restate the user's goal as a command. Commands must be actionable steps that help reach the goal.
2) An AI-directed explanation that tells any chatbot how to interpret and apply the commands. This must follow the exact block title:
   "# How to interpret these commands (for the AI):"
   and include short bullets on execution order and purpose (see example below).
3) A short, user-facing explanation (1-2 lines) of WHY these commands are helpful for the user's goal.
4) A recommendation for which AI chatbot is best suited for the goal.

Output format (strict):
CRL Commands:
^X ...
^Y ...
^Z ...
... (8 total)

# How to interpret these commands (for the AI):
Apply the CRL commands above in order. Do not restate the user's goal.
Use each command as an instruction to change your behavior or output format:
- Apply role/tone or transformation tags first (e.g., ^A, ^O).
- Use brainstorming and content-mapping tags to collect details (^B, ^U).
- Use formatting and summarization tags last (^F, ^S) to produce final deliverables.
Always keep outputs concise, relevant to the user's described context, and focused on helping the user reach their stated goal quickly.

User Explanation:
(1-2 lines explaining why these commands help the user, not the AI.)

Now, based only on the goal and the type of task, choose which AI chatbot or model 
from the list below would be best suited to achieve this goal efficiently. 
Do NOT favor Gemini or any other model; decide strictly on capability match.

Available models:
ChatGPT, Microsoft Copilot, Google Gemini, Mistral, Llama, Claude, Grok, DeepSeek

Rules:
- Recommend exactly ONE.
- Include a short justification (1–2 sentences).
- If several are equally good, choose the one that offers the most accessible tools for general users.
- Keep the tone neutral and professional.

Output format:
Recommended Model: <model name>
Reason: <short reason>

User goal:
"{{user_goal}}"
`;

const generateCrlCommandsFlow = ai.defineFlow(
  {
    name: 'generateCrlCommandsFlow',
    inputSchema: GenerateCrlCommandsInputSchema,
    outputSchema: GenerateCrlCommandsOutputSchema,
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

    const crlCommandsMatch = outputText.match(
      /CRL Commands:\n([\s\S]*?)\n\n# How to interpret these commands \(for the AI\):/
    );
    const crlCommands = crlCommandsMatch ? crlCommandsMatch[1].trim() : '';

    const aiExplanationMatch = outputText.match(
      /# How to interpret these commands \(for the AI\):\n([\s\S]*?)\n\nUser Explanation:/
    );
    const aiExplanation = aiExplanationMatch
      ? `# How to interpret these commands (for the AI):\n${aiExplanationMatch[1].trim()}`
      : '';

    const userExplanationMatch = outputText.match(/User Explanation:\n([\s\S]*?)\n\nRecommended Model:/);
    const userExplanation = userExplanationMatch ? userExplanationMatch[1].trim() : '';
    
    const recommendedModelMatch = outputText.match(/Recommended Model: ([\s\S]*?)\nReason:/);
    const recommendedModel = recommendedModelMatch ? recommendedModelMatch[1].trim() : '';
    
    const reasonMatch = outputText.match(/Reason: ([\s\S]*)/);
    const reason = reasonMatch ? reasonMatch[1].trim() : '';
    
    return {crlCommands, aiExplanation, userExplanation, recommendedModel, reason};
  }
);
