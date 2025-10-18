'use server';

import { suggestConnections, type SuggestConnectionsInput } from '@/ai/flows/suggest-connections';

export async function handleSuggestConnections(input: SuggestConnectionsInput) {
  try {
    if (input.familyMembers.length < 2) {
      return { success: true, data: [] };
    }
    const suggestions = await suggestConnections(input);
    return { success: true, data: suggestions };
  } catch (error) {
    console.error('Error suggesting connections:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to get suggestions: ${errorMessage}` };
  }
}
