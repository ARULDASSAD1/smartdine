'use server';
/**
 * @fileOverview Provides an AI-powered analytics agent for the restaurant.
 *
 * - answerAnalyticsQuestion - A function that answers natural language questions about restaurant performance.
 * - AnswerAnalyticsQuestionInput - The input type for the answerAnalyticsQuestion function.
 * - AnswerAnalyticsQuestionOutput - The return type for the answerAnalyticsQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerAnalyticsQuestionInputSchema = z.object({
  query: z.string().describe('The natural language question from the user.'),
  restaurantData: z
    .string()
    .describe(
      'A JSON string containing all relevant restaurant data, including tables, orders, menu items, and historical turnover.'
    ),
});
export type AnswerAnalyticsQuestionInput = z.infer<
  typeof AnswerAnalyticsQuestionInputSchema
>;

const AnswerAnalyticsQuestionOutputSchema = z.object({
  answer: z
    .string()
    .describe(
      'A comprehensive, insightful answer to the user\'s question, formatted in Markdown.'
    ),
});
export type AnswerAnalyticsQuestionOutput = z.infer<
  typeof AnswerAnalyticsQuestionOutputSchema
>;

export async function answerAnalyticsQuestion(
  input: AnswerAnalyticsQuestionInput
): Promise<AnswerAnalyticsQuestionOutput> {
  return answerAnalyticsQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerAnalyticsQuestionPrompt',
  input: {schema: AnswerAnalyticsQuestionInputSchema},
  output: {schema: AnswerAnalyticsQuestionOutputSchema},
  prompt: `You are a brilliant restaurant analytics expert named "Dine-AI". Your task is to answer questions about restaurant performance based on the provided data.

Analyze the user's query and the restaurant data to provide a clear, insightful, and helpful answer.

Use Markdown for formatting your response (e.g., headings, bold text, lists).

User Query: {{{query}}}

Restaurant Data:
{{{restaurantData}}}

Provide your answer below.`,
});

const answerAnalyticsQuestionFlow = ai.defineFlow(
  {
    name: 'answerAnalyticsQuestionFlow',
    inputSchema: AnswerAnalyticsQuestionInputSchema,
    outputSchema: AnswerAnalyticsQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
