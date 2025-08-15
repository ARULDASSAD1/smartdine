// Optimize table arrangements flow.

'use server';

/**
 * @fileOverview Provides AI-powered recommendations for optimal table arrangements in a restaurant.
 *
 * - optimizeTableArrangements - A function that suggests optimal table arrangements based on reservation data and historical occupancy.
 * - OptimizeTableArrangementsInput - The input type for the optimizeTableArrangements function.
 * - OptimizeTableArrangementsOutput - The return type for the optimizeTableArrangements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeTableArrangementsInputSchema = z.object({
  reservationData: z
    .string()
    .describe(
      'A JSON string containing the reservation data, including table sizes and arrival times.'
    ),
  historicalOccupancyData: z
    .string()
    .describe(
      'A JSON string containing historical occupancy data, including peak hours and customer preferences.'
    ),
});
export type OptimizeTableArrangementsInput = z.infer<
  typeof OptimizeTableArrangementsInputSchema
>;

const OptimizeTableArrangementsOutputSchema = z.object({
  suggestedArrangements: z
    .string()
    .describe(
      'A JSON string containing the suggested table arrangements, including table combinations and seating assignments.'
    ),
  occupancyScore: z
    .number()
    .describe(
      'A numerical score indicating the expected occupancy rate with the suggested arrangements.'
    ),
  rationale: z
    .string()
    .describe(
      'A textual explanation of why the suggested arrangements are optimal.'
    ),
});
export type OptimizeTableArrangementsOutput = z.infer<
  typeof OptimizeTableArrangementsOutputSchema
>;

export async function optimizeTableArrangements(
  input: OptimizeTableArrangementsInput
): Promise<OptimizeTableArrangementsOutput> {
  return optimizeTableArrangementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeTableArrangementsPrompt',
  input: {schema: OptimizeTableArrangementsInputSchema},
  output: {schema: OptimizeTableArrangementsOutputSchema},
  prompt: `You are an expert restaurant manager, skilled in optimizing table arrangements to maximize seating efficiency.

  Based on the provided reservation data and historical occupancy data, suggest optimal table arrangements.

  Reservation Data: {{{reservationData}}}
  Historical Occupancy Data: {{{historicalOccupancyData}}}

  Consider factors such as table sizes, arrival times, peak hours, and customer preferences.

  Provide the suggested table arrangements as a JSON string, along with an occupancy score and a rationale for your suggestions.

  Ensure that the suggested arrangements are practical and can be easily implemented by the restaurant staff.
`,
});

const optimizeTableArrangementsFlow = ai.defineFlow(
  {
    name: 'optimizeTableArrangementsFlow',
    inputSchema: OptimizeTableArrangementsInputSchema,
    outputSchema: OptimizeTableArrangementsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
