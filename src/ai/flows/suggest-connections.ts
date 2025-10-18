'use server';
/**
 * @fileOverview Suggests potential connections between individuals in a family tree based on entered data.
 *
 * - suggestConnections - A function that suggests connections between family members.
 * - SuggestConnectionsInput - The input type for the suggestConnections function.
 * - SuggestConnectionsOutput - The return type for the suggestConnections function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestConnectionsInputSchema = z.object({
  familyMembers: z.array(
    z.object({
      id: z.string().describe('Unique identifier for the family member.'),
      name: z.string().describe('Name of the family member.'),
      dateOfBirth: z.string().optional().describe('Date of birth of the family member.'),
      placeOfBirth: z.string().optional().describe('Place of birth of the family member.'),
      position: z.object({ x: z.number(), y: z.number() }),
    })
  ).describe('Array of family members with their details.'),
  currentMemberId: z.string().describe('The ID of the family member to find connections for.'),
});
export type SuggestConnectionsInput = z.infer<typeof SuggestConnectionsInputSchema>;

const SuggestConnectionsOutputSchema = z.array(
  z.object({
    memberId: z.string().describe('The ID of the suggested family member connection.'),
    relationship: z.string().describe('The suggested relationship type (e.g., parent, child, sibling, spouse).'),
    confidence: z.number().describe('Confidence level of the suggested connection (0 to 1).'),
  })
).describe('Array of suggested family member connections.');
export type SuggestConnectionsOutput = z.infer<typeof SuggestConnectionsOutputSchema>;

export async function suggestConnections(input: SuggestConnectionsInput): Promise<SuggestConnectionsOutput> {
  return suggestConnectionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestConnectionsPrompt',
  input: {schema: SuggestConnectionsInputSchema},
  output: {schema: SuggestConnectionsOutputSchema},
  prompt: `You are an AI assistant designed to suggest potential connections between family members in a family tree.

Given the following list of family members and details:

{{#each familyMembers}}
- ID: {{this.id}}, Name: {{this.name}}, Date of Birth: {{this.dateOfBirth}}, Place of Birth: {{this.placeOfBirth}}
{{/each}}

Suggest potential connections for family member with ID: {{currentMemberId}}.
Consider names, dates of birth, and places of birth when suggesting connections.
Provide relationship suggestions (parent, child, sibling, spouse) and a confidence level (0 to 1) for each suggestion.

Format your response as a JSON array of objects, where each object has the following properties:
- memberId (string): The ID of the suggested family member connection.
- relationship (string): The suggested relationship type (e.g., parent, child, sibling, spouse).
- confidence (number): Confidence level of the suggested connection (0 to 1).
`,
});

const suggestConnectionsFlow = ai.defineFlow(
  {
    name: 'suggestConnectionsFlow',
    inputSchema: SuggestConnectionsInputSchema,
    outputSchema: SuggestConnectionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
