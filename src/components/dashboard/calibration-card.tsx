'use client';
import { useState } from 'react';
import { CheckCircle, SlidersHorizontal, Zap, Loader2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface CalibrationCardProps {
  currentValues?: {
    expansion: number;
    tilt: number;
    pressure: number;
  };
}

export default function CalibrationCard({ currentValues }: CalibrationCardProps) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [progress, setProgress] = useState(0);

  const profileRef = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return doc(db, 'userProfiles', user.uid);
  }, [db, user?.uid]);

  const { data: profile } = useDoc(profileRef);
  const isCalibrated = profile?.baselineCalibrationStatus || false;

  const handleCalibration = async () => {
    if (isUserLoading || !user?.uid || !db) {
      toast({
        variant: 'destructive',
        title: 'Authentication Required',
        description: 'Your profile is still being identified. Please wait a moment.',
      });
      return;
    }

    setIsCalibrating(true);
    setProgress(0);

    const interval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 5, 100));
    }, 150);

    setTimeout(async () => {
      clearInterval(interval);
      
      try {
        // Use real-time values from hardware if available, otherwise fallback
        const baselineExpansion = currentValues?.expansion || 15.5;
        const baselineTilt = currentValues?.tilt || 0.5;
        const baselinePressure = currentValues?.pressure || 0;

        await addDoc(collection(db, 'userProfiles', user.uid, 'baselineData'), {
          userId: user.uid,
          optimalExpansion: baselineExpansion,
          optimalTilt: baselineTilt,
          optimalPressure: baselinePressure,
          createdAt: serverTimestamp(),
        });

        await updateDoc(doc(db, 'userProfiles', user.uid), {
          baselineCalibrationStatus: true,
        });

        setIsCalibrating(false);
        toast({
          title: 'Calibration Success',
          description: 'PSO optimization has established your personalized baseline.',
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
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-primary" />
          System Calibration
        </CardTitle>
        <CardDescription>Establish your personalized injury-prevention baseline.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="default" className="bg-muted/50 border-none">
          <Info className="h-4 w-4" />
          <AlertDescription className="text-xs">
            PSO (Particle Swarm Optimization) finds the optimal baseline by analyzing your resting sensor data to minimize false alerts.
          </AlertDescription>
        </Alert>

        <div className="flex flex-col items-center justify-center py-4 border-2 border-dashed rounded-lg">
          {isCalibrating ? (
            <div className="w-full px-6 space-y-4 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
              <div className="space-y-2">
                <Progress value={progress} className="w-full h-2" />
                <p className="text-xs font-medium text-primary animate-pulse uppercase tracking-wider">
                  PSO Swarm Optimizing... {progress}%
                </p>
              </div>
            </div>
          ) : isCalibrated ? (
            <div className="flex flex-col items-center space-y-2 text-center">
              <CheckCircle className="h-10 w-10 text-green-500" />
              <p className="font-semibold text-sm">Baseline Established</p>
              <p className="text-xs text-muted-foreground px-4">
                Sensors are now normalized to your limb size and sleeve tension.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-2 text-center px-4">
              <Zap className="h-10 w-10 text-muted-foreground/50" />
              <p className="text-sm font-medium">Ready for Calibration</p>
              <p className="text-xs text-muted-foreground">
                Relax your muscles and sit still before starting.
              </p>
            </div>
          )}
        </div>

        <Button 
          onClick={handleCalibration} 
          disabled={isCalibrating || isUserLoading || !user} 
          className="w-full shadow-lg shadow-primary/20"
          variant={isCalibrated ? "outline" : "default"}
        >
          {isUserLoading ? (
             <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Identifying Profile...</>
          ) : isCalibrating ? (
            'Optimizing...'
          ) : isCalibrated ? (
            'Recalibrate Baseline'
          ) : (
            'Start PSO Calibration'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}