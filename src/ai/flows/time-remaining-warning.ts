'use server';

/**
 * @fileOverview An AI agent that determines if the countdown timer has reached 20% of its initial value.
 *
 * - timeRemainingWarning - A function that checks if the time remaining is less than or equal to 20% of the initial time.
 * - TimeRemainingWarningInput - The input type for the timeRemainingWarning function.
 * - TimeRemainingWarningOutput - The return type for the timeRemainingWarning function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TimeRemainingWarningInputSchema = z.object({
  initialTime: z.number().describe('The initial time set for the countdown timer in seconds.'),
  timeRemaining: z.number().describe('The time remaining on the countdown timer in seconds.'),
});
export type TimeRemainingWarningInput = z.infer<typeof TimeRemainingWarningInputSchema>;

const TimeRemainingWarningOutputSchema = z.object({
  shouldWarn: z
    .boolean()
    .describe(
      'Whether or not a warning should be displayed to the user, indicating that the time is short.'
    ),
});
export type TimeRemainingWarningOutput = z.infer<typeof TimeRemainingWarningOutputSchema>;

export async function timeRemainingWarning(input: TimeRemainingWarningInput): Promise<TimeRemainingWarningOutput> {
  return timeRemainingWarningFlow(input);
}

const timeRemainingWarningPrompt = ai.definePrompt({
  name: 'timeRemainingWarningPrompt',
  input: {schema: TimeRemainingWarningInputSchema},
  output: {schema: TimeRemainingWarningOutputSchema},
  prompt: `You are an expert timer assistant. Determine whether or not a user should be warned that time is running out. You must set the shouldWarn boolean accordingly.

      The initial time was {{{initialTime}}} seconds. The time remaining is {{{timeRemaining}}} seconds.

      Should the user be warned?`,
});

const timeRemainingWarningFlow = ai.defineFlow(
  {
    name: 'timeRemainingWarningFlow',
    inputSchema: TimeRemainingWarningInputSchema,
    outputSchema: TimeRemainingWarningOutputSchema,
  },
  async input => {
    const {output} = await timeRemainingWarningPrompt(input);
    return output!;
  }
);
