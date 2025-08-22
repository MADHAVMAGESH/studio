'use server';
/**
 * @fileOverview A movie poster generation AI agent.
 *
 * - generateMoviePoster - A function that generates a movie poster based on the title and genre.
 * - GenerateMoviePosterInput - The input type for the generateMoviePoster function.
 * - GenerateMoviePosterOutput - The return type for the generateMoviePoster function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateMoviePosterInputSchema = z.object({
  title: z.string().describe('The title of the movie.'),
  genre: z.string().describe('The genre of the movie.'),
});

export type GenerateMoviePosterInput = z.infer<
  typeof GenerateMoviePosterInputSchema
>;

const GenerateMoviePosterOutputSchema = z.object({
  posterDataUri: z
    .string()
    .describe(
      "The generated movie poster as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});

export type GenerateMoviePosterOutput = z.infer<
  typeof GenerateMoviePosterOutputSchema
>;

export async function generateMoviePoster(
  input: GenerateMoviePosterInput
): Promise<GenerateMoviePosterOutput> {
  return generateMoviePosterFlow(input);
}

const generateMoviePosterFlow = ai.defineFlow(
  {
    name: 'generateMoviePosterFlow',
    inputSchema: GenerateMoviePosterInputSchema,
    outputSchema: GenerateMoviePosterOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: `Generate a movie poster for a film titled "${input.title}". It is a ${input.genre} movie. The poster should be cinematic and visually appealing. Do not include any text or titles on the image.`,
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });

    if (!media?.url) {
      throw new Error('Image generation failed.');
    }

    return {
      posterDataUri: media.url,
    };
  }
);
