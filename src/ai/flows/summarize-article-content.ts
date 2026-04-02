
/**
 * @fileOverview This file defines a Genkit flow for summarizing article content.
 * Not: Statik export uyumluluğu için 'use server' kaldırıldı.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeArticleContentInputSchema = z.object({
  articleContent: z.string().describe('The full content of the article to be summarized.'),
});
export type SummarizeArticleContentInput = z.infer<
  typeof SummarizeArticleContentInputSchema
>;

const SummarizeArticleContentOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the article content.'),
});
export type SummarizeArticleContentOutput = z.infer<
  typeof SummarizeArticleContentOutputSchema
>;

export async function summarizeArticleContent(
  input: SummarizeArticleContentInput
): Promise<SummarizeArticleContentOutput> {
  return summarizeArticleContentFlow(input);
}

const summarizeArticlePrompt = ai.definePrompt({
  name: 'summarizeArticlePrompt',
  input: {schema: SummarizeArticleContentInputSchema},
  output: {schema: SummarizeArticleContentOutputSchema},
  prompt: `Summarize the following article, focusing on its main points and key takeaways, into a concise paragraph.

Article:
{{{articleContent}}}`,
});

const summarizeArticleContentFlow = ai.defineFlow(
  {
    name: 'summarizeArticleContentFlow',
    inputSchema: SummarizeArticleContentInputSchema,
    outputSchema: SummarizeArticleContentOutputSchema,
  },
  async input => {
    const {output} = await summarizeArticlePrompt(input);
    return output!;
  }
);
