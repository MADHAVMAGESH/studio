// This file uses server-side code.
'use server';

/**
 * @fileOverview Movie recommendation AI agent.
 *
 * - recommendMovies - A function that recommends movies based on viewing habits and preferred genres.
 * - RecommendMoviesInput - The input type for the recommendMovies function.
 * - RecommendMoviesOutput - The return type for the recommendMovies function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendMoviesInputSchema = z.object({
  viewingHistory: z
    .array(z.string())
    .describe('An array of movie titles the user has watched.'),
  preferredGenres: z
    .array(z.string())
    .describe('An array of the user\'s preferred movie genres.'),
  count: z.number().default(3).describe('Number of movies to recommend'),
});

export type RecommendMoviesInput = z.infer<typeof RecommendMoviesInputSchema>;

const RecommendMoviesOutputSchema = z.object({
  recommendations: z
    .array(z.string())
    .describe('An array of recommended movie titles.'),
});

export type RecommendMoviesOutput = z.infer<typeof RecommendMoviesOutputSchema>;

export async function recommendMovies(input: RecommendMoviesInput): Promise<RecommendMoviesOutput> {
  return recommendMoviesFlow(input);
}

const recommendMoviesPrompt = ai.definePrompt({
  name: 'recommendMoviesPrompt',
  input: {schema: RecommendMoviesInputSchema},
  output: {schema: RecommendMoviesOutputSchema},
  prompt: `You are a movie expert. Recommend {{{count}}} movies based on the user's viewing history and preferred genres.

Here is the viewing history:
{{#each viewingHistory}}
- {{{this}}}
{{/each}}

Here are the preferred genres:
{{#each preferredGenres}}
- {{{this}}}
{{/each}}

Return ONLY a list of movie titles. Do not include any additional information or explanations.
`,
});

const recommendMoviesFlow = ai.defineFlow(
  {
    name: 'recommendMoviesFlow',
    inputSchema: RecommendMoviesInputSchema,
    outputSchema: RecommendMoviesOutputSchema,
  },
  async input => {
    const {output} = await recommendMoviesPrompt(input);
    return output!;
  }
);
