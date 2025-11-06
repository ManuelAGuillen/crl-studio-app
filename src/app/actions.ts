'use server';

import {
  generateSrlCommands,
  GenerateSrlCommandsOutput,
} from '@/ai/flows/generate-srl-commands';

type ActionResult = {
  data?: GenerateSrlCommandsOutput;
  error?: string;
};

export async function generateCommandsAction(goal: string): Promise<ActionResult> {
  try {
    if (!goal.trim()) {
      return { error: 'Goal cannot be empty.' };
    }
    const result = await generateSrlCommands(goal);
    return { data: result };
  } catch (error) {
    console.error('Error generating SRL commands:', error);
    return { error: 'An unexpected error occurred. Please try again later.' };
  }
}
