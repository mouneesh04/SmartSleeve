'use server';

import { ai } from '@/ai/genkit';
import { aiInjuryRiskAssessment } from '@/ai/flows/ai-injury-risk-assessment-flow';
import type { AIInjuryRiskAssessmentInput, AIInjuryRiskAssessmentOutput } from '@/ai/flows/ai-injury-risk-assessment-flow';

export interface FormState {
  status: 'idle' | 'loading' | 'success' | 'error';
  message: string;
  result: AIInjuryRiskAssessmentOutput | null;
}

export async function getAIAssessment(prevState: FormState, formData: FormData): Promise<FormState> {
  const input: AIInjuryRiskAssessmentInput = {
    historicalSensorDataSummary: formData.get('historicalSensorDataSummary') as string,
    activityDescription: formData.get('activityDescription') as string,
    environmentalFactorsDescription: formData.get('environmentalFactorsDescription') as string,
    userAge: Number(formData.get('userAge')),
    userHeightCm: Number(formData.get('userHeightCm')),
    userWeightKg: Number(formData.get('userWeightKg')),
    userActivityType: formData.get('userActivityType') as string,
  };

  try {
    const result = await aiInjuryRiskAssessment(input);
    return {
      status: 'success',
      message: 'Assessment completed successfully.',
      result,
    };
  } catch (error) {
    console.error('AI Assessment Error:', error);
    return {
      status: 'error',
      message: 'An error occurred during the assessment.',
      result: null,
    };
  }
}
