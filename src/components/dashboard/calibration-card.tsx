'use client';
import { useState } from 'react';
import { CheckCircle, SlidersHorizontal, Zap, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { useUser, useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';

export default function CalibrationCard() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isCalibrated, setIsCalibrated] = useState(false);

  const handleCalibration = async () => {
    if (!user?.uid || !db) return;

    setIsCalibrating(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 10, 100));
    }, 300);

    // Simulate PSO-based optimization calculation
    setTimeout(async () => {
      clearInterval(interval);
      
      try {
        // Save Baseline Data (PSO Result)
        await addDoc(collection(db, 'userProfiles', user.uid, 'baselineData'), {
          userId: user.uid,
          optimalExpansion: 75.4, // Simulating optimized value
          optimalTilt: 2.1,
          optimalPressure: 45.8,
          createdAt: serverTimestamp(),
        });

        // Update User Profile Status
        await updateDoc(doc(db, 'userProfiles', user.uid), {
          baselineCalibrationStatus: true,
        });

        setIsCalibrating(false);
        setIsCalibrated(true);
        toast({
          title: 'Calibration Complete',
          description: 'Your baseline (via PSO optimization) has been successfully saved.',
          action: <CheckCircle className="text-green-500" />,
        });
      } catch (error: any) {
        setIsCalibrating(false);
        toast({
          variant: 'destructive',
          title: 'Calibration Failed',
          description: error.message || 'Could not save baseline data.',
        });
      }
    }, 3000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>System Calibration</CardTitle>
        <CardDescription>Calibrate the system to your personal baseline using PSO optimization.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center space-y-4">
        {isCalibrating ? (
          <>
            <Progress value={progress} className="w-full" />
            <p className="text-sm text-muted-foreground">Running Particle Swarm Optimization...</p>
          </>
        ) : isCalibrated ? (
          <div className="flex flex-col items-center space-y-2 text-center">
            <CheckCircle className="h-12 w-12 text-green-500" />
            <p className="font-semibold">System Calibrated</p>
            <p className="text-xs text-muted-foreground">Optimal baseline recorded in Firestore.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-2">
            <SlidersHorizontal className="h-12 w-12 text-muted-foreground" />
            <p>Ready to calibrate</p>
          </div>
        )}

        <Button onClick={handleCalibration} disabled={isCalibrating} className="w-full">
          {isCalibrating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Calibrating...
            </>
          ) : isCalibrated ? (
            'Re-calibrate'
          ) : (
            'Start Calibration'
          )}
          {!isCalibrating && <Zap className="ml-2 h-4 w-4" />}
        </Button>
      </CardContent>
    </Card>
  );
}
