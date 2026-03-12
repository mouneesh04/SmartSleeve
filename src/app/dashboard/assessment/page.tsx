'use client';

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { getAIAssessment, FormState } from './actions';
import { BrainCircuit, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useUser, useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

const initialState: FormState = {
  status: 'idle',
  message: '',
  result: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
      {pending ? 'Analyzing Biomechanics...' : 'Generate AI Risk Report'}
    </Button>
  );
}

function ResultDisplay({ result }: { result: FormState['result'] }) {
  if (!result) return null;

  return (
    <Card className="mt-6 bg-card/50">
      <CardHeader>
        <CardTitle>AI Risk Assessment Result</CardTitle>
        <CardDescription>
          Risk Score: <span className="font-bold text-primary">{result.riskScore}/100</span> ({result.riskLevel})
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h3 className="font-semibold">Detailed Assessment</h3>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">{result.detailedAssessment}</p>
        </div>
        <div>
          <h3 className="font-semibold">Recommendations</h3>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">{result.recommendations}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AssessmentPage() {
  const [state, formAction] = useActionState(getAIAssessment, initialState);
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  // Save the result as an alert when it succeeds
  useEffect(() => {
    if (state.status === 'success' && state.result && user?.uid && db) {
      const saveAssessmentAsAlert = async () => {
        try {
          await addDoc(collection(db, 'userProfiles', user.uid, 'alerts'), {
            userId: user.uid,
            riskLevel: state.result!.riskLevel,
            muscleZone: 'Systemic',
            message: `AI Assessment: ${state.result!.riskScore}/100. ${state.result!.detailedAssessment.substring(0, 100)}...`,
            timestamp: serverTimestamp(),
          });
          toast({
            title: 'Report Saved',
            description: 'Your AI assessment has been saved to your history.',
          });
        } catch (e) {
          console.error('Failed to save assessment to history', e);
        }
      };
      saveAssessmentAsAlert();
    }
  }, [state.status, state.result, user?.uid, db, toast]);

  return (
    <div className="mt-4">
      <Card>
        <CardHeader>
          <CardTitle>AI Injury Risk Assessment</CardTitle>
          <CardDescription>
            Our advanced AI analyzes your biomechanical data and provides a detailed risk profile.
          </CardDescription>
        </CardHeader>
        <form action={formAction}>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="userAge">Age</Label>
                <Input id="userAge" name="userAge" type="number" defaultValue="32" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="userHeightCm">Height (cm)</Label>
                <Input id="userHeightCm" name="userHeightCm" type="number" defaultValue="180" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="userWeightKg">Weight (kg)</Label>
                <Input id="userWeightKg" name="userWeightKg" type="number" defaultValue="85" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="userActivityType">Activity Type</Label>
                <Input id="userActivityType" name="userActivityType" defaultValue="Weightlifting" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="activityDescription">Recent Activity Description</Label>
              <Textarea
                id="activityDescription"
                name="activityDescription"
                placeholder="e.g., 'Heavy bicep curls, 3 sets of 8 reps. Felt a slight twinge in right arm.'"
                defaultValue="Completed a 1-hour session focusing on upper body strength. Performed bench presses, overhead presses, and bicep curls with progressively heavier weights."
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="historicalSensorDataSummary">Historical Sensor Data Summary</Label>
              <Textarea
                id="historicalSensorDataSummary"
                name="historicalSensorDataSummary"
                placeholder="e.g., 'Past data shows consistent uneven load favoring the left side during squats.'"
                defaultValue="Historical data shows a tendency for right-arm dominance in lifting activities, with occasional spikes in tricep strain on the right side."
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="environmentalFactorsDescription">Environmental Factors</Label>
              <Textarea
                id="environmentalFactorsDescription"
                name="environmentalFactorsDescription"
                placeholder="e.g., 'Workout performed in a cold gym, approximately 15°C.'"
                defaultValue="Gym environment was cool and dry, around 20°C. No unusual environmental conditions."
                required
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col items-start">
            <SubmitButton />
            {state.status === 'error' && <p className="mt-2 text-sm text-destructive">{state.message}</p>}
          </CardFooter>
        </form>
      </Card>
      {state.status === 'success' && <ResultDisplay result={state.result} />}
    </div>
  );
}
