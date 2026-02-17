'use server';
/**
 * @fileOverview This file implements a Genkit flow for AI-generated detailed risk assessments of biomechanical injuries.
 * It analyzes historical sensor data, activity patterns, environmental factors, and user profile to identify potential risks.
 *
 * - aiInjuryRiskAssessment - A function that handles the biomechanical injury risk assessment process.
 * - AIInjuryRiskAssessmentInput - The input type for the aiInjuryRiskAssessment function.
 * - AIInjuryRiskAssessmentOutput - The return type for the aiInjuryRiskAssessment function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AIInjuryRiskAssessmentInputSchema = z.object({
  historicalSensorDataSummary: z
    .string()
    .describe(
      'A summary of historical sensor data, including past strain patterns, anomalies, and trends.'
    ),
  activityDescription: z
    .string()
    .describe('A description of the user\'s recent and typical activity patterns.'),
  environmentalFactorsDescription: z
    .string()
    .describe('A description of relevant environmental factors (e.g., weather, temperature, humidity).'),
  userAge: z.number().describe('The age of the user in years.'),
  userHeightCm: z.number().describe('The height of the user in centimeters.'),
  userWeightKg: z.number().describe('The weight of the user in kilograms.'),
  userActivityType: z
    .string()
    .describe('The primary activity type of the user (e.g., "weightlifting", "running", "cycling").'),
});
export type AIInjuryRiskAssessmentInput = z.infer<typeof AIInjuryRiskAssessmentInputSchema>;

const AIInjuryRiskAssessmentOutputSchema = z.object({
  riskScore: z
    .number()
    .min(0)
    .max(100)
    .describe('A numerical score from 0 to 100 indicating the overall biomechanical injury risk, where 100 is highest risk.'),
  riskLevel: z
    .enum(['Low', 'Medium', 'High'])
    .describe('A categorical classification of the injury risk.'),
  detailedAssessment: z
    .string()
    .describe('A comprehensive markdown-formatted assessment of identified biomechanical risks and their potential implications.'),
  recommendations: z
    .string()
    .describe('Actionable markdown-formatted recommendations to mitigate identified risks and improve biomechanical health.'),
});
export type AIInjuryRiskAssessmentOutput = z.infer<typeof AIInjuryRiskAssessmentOutputSchema>;

export async function aiInjuryRiskAssessment(
  input: AIInjuryRiskAssessmentInput
): Promise<AIInjuryRiskAssessmentOutput> {
  return aiInjuryRiskAssessmentFlow(input);
}

const aiInjuryRiskAssessmentPrompt = ai.definePrompt({
  name: 'aiInjuryRiskAssessmentPrompt',
  input: { schema: AIInjuryRiskAssessmentInputSchema },
  output: { schema: AIInjuryRiskAssessmentOutputSchema },
  prompt: `You are an AI biomechanical injury assessment specialist for the Smart Sleeve system. Your task is to analyze the provided user data and generate a detailed risk assessment, identifying potential biomechanical injury risks based on historical sensor data, activity patterns, environmental factors, and user profile. Provide proactive recommendations.

Consider the following information for your assessment:

User Profile:
- Age: {{{userAge}}} years
- Height: {{{userHeightCm}}} cm
- Weight: {{{userWeightKg}}} kg
- Activity Type: {{{userActivityType}}}

Historical Sensor Data Summary:
{{{historicalSensorDataSummary}}}

Recent Activity Description:
{{{activityDescription}}}

Environmental Factors:
{{{environmentalFactorsDescription}}}

Based on this information, provide a comprehensive assessment.
Your detailed assessment should:
- Identify specific biomechanical risks (e.g., overpronation, uneven load distribution, poor posture in specific movements).
- Explain *why* these are risks based on the provided data.
- Indicate potential body areas affected.

Your recommendations should be actionable and practical, suggesting steps the user can take to mitigate these risks. These could include specific exercises, adjustments to activity, use of external aids, or advice on monitoring.

Ensure your output strictly adheres to the JSON schema provided.`,
});

const aiInjuryRiskAssessmentFlow = ai.defineFlow(
  {
    name: 'aiInjuryRiskAssessmentFlow',
    inputSchema: AIInjuryRiskAssessmentInputSchema,
    outputSchema: AIInjuryRiskAssessmentOutputSchema,
  },
  async (input) => {
    const { output } = await aiInjuryRiskAssessmentPrompt(input);
    return output!;
  }
);
