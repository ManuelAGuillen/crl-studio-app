# **App Name**: Freemantaur AI

## Core Features:

- Goal Input: Allow users to input their goal in a text area.
- SRL Command Generation: Use the Gemini API to transform the user's goal into 3-5 SRL commands from the Freemantaur tier (8 commands).
- Command Display: Display the generated SRL commands in a clear, formatted list.
- Copy-Ready Prompt: Combine the commands and explanations into a single copyable block for easy use in chatbots.
- Copy to Clipboard: Add a button to easily copy the final prompt to the clipboard.
- Store Goals: Store the goal, srl commands, explanation and timestamp in Firestore.

## Style Guidelines:

- Primary color: Indigo (#4F46E5) for a modern, AI-focused feel.
- Background color: Light gray (#F3F4F6) for a clean, minimalist look.
- Accent color: Violet (#8B5CF6) for highlighting interactive elements and buttons.
- Body and headline font: 'Inter', a grotesque-style sans-serif font with a modern, machined look. It is used for headlines or body text.
- Three-block layout: Input (top), SRL Commands (left), and Copy-Ready Prompt (right, below).
- Minimalist icons for the "Copy to Clipboard" button.
- Subtle animations on button clicks and command generation.