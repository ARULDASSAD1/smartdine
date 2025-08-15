'use server';
/**
 * @fileOverview Provides AI-powered wait time predictions for a restaurant.
 *
 * - predictWaitTime - A function that estimates wait time based on party size and current restaurant data.
 * - PredictWaitTimeInput - The input type for the predictWaitTime function.
 * - PredictWaitTimeOutput - The return type for the predictWaitTime function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictWaitTimeInputSchema = z.object({
  partySize: z.number().describe('The size of the party requesting a table.'),
  tablesData: z
    .string()
    .describe(
      'A JSON string representing the current status of all tables in the restaurant.'
    ),
  reservationsData: z
    .string()
    .describe(
      'A JSON string of upcoming reservations.'
    ),
});
export type PredictWaitTimeInput = z.infer<typeof PredictWaitTimeInputSchema>;

const PredictWaitTimeOutputSchema = z.object({
  predictedWaitTime: z
    .number()
    .describe('The estimated wait time in minutes.'),
  rationale: z
    .string()
    .describe(
      'A textual explanation of how the wait time was predicted, considering current occupancy, reservations, and typical turnover.'
    ),
});
export type PredictWaitTimeOutput = z.infer<typeof PredictWaitTimeOutputSchema>;

export async function predictWaitTime(
  input: PredictWaitTimeInput
): Promise<PredictWaitTimeOutput> {
  return predictWaitTimeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictWaitTimePrompt',
  input: {schema: PredictWaitTimeInputSchema},
  output: {schema: PredictWaitTimeOutputSchema},
  prompt: `You are an expert restaurant host with an uncanny ability to predict wait times accurately.

  Based on the provided party size, current table statuses, and upcoming reservations, estimate the wait time for a table.

  Party Size: {{{partySize}}}
  Tables Data: {{{tablesData}}}
  Reservations Data: {{{reservationsData}}}

  Consider the following:
  - Tables currently occupied will become available after an average of 60-90 minutes.
  - Reserved tables will be occupied at their reservation time.
  - Smaller tables turn over faster than larger tables.

  Provide the estimated wait time in minutes and a brief rationale for your prediction.
`,
});

const predictWaitTimeFlow = ai.defineFlow(
  {
    name: 'predictWaitTimeFlow',
    inputSchema: PredictWaitTimeInputSchema,
    outputSchema: PredictWaitTimeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
