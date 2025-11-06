'use server';

import {
  generateSrlCommands,
  GenerateSrlCommandsOutput,
} from '@/ai/flows/generate-srl-commands';

// Helper function to filter out commands that are just restatements of the goal
function isRestatement(command: string, userGoal: string): boolean {
  const normalize = (s: string) => s.toLowerCase().replace(/[^\w\s]/g, '').trim();
  const cmd = normalize(command);
  const goal = normalize(userGoal);
  
  if (!goal) return false;

  const goalWords = goal.split(/\s+/).filter(w => w.length > 3);
  if (goalWords.length === 0) return false;

  let matches = 0;
  for (const w of goalWords) {
    if (cmd.includes(w)) {
      matches++;
    }
  }
  return (matches / goalWords.length) > 0.6; // >60% overlap => probable restatement
}

type ActionResult = {
  data?: GenerateSrlCommandsOutput;
  error?: string;
};

export async function generateCommandsAction(goal: string): Promise<ActionResult> {
  try {
    if (!goal.trim()) {
      return { error: 'Goal cannot be empty.' };
    }
    
    let result = await generateSrlCommands(goal);

    // Filter the generated commands
    if (result.srlCommands) {
      const commandsArray = result.srlCommands.split('\n');
      const filteredCommands = commandsArray.filter(cmd => !isRestatement(cmd, goal));
      result.srlCommands = filteredCommands.join('\n');
    }

    return { data: result };
  } catch (error) {
    console.error('Error generating SRL commands:', error);
    return { error: 'An unexpected error occurred. Please try again later.' };
  }
}
