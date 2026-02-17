'use client';
import { useState } from 'react';
import { CheckCircle, SlidersHorizontal, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

export default function CalibrationCard() {
  const { toast } = useToast();
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isCalibrated, setIsCalibrated] = useState(true);

  const handleCalibration = () => {
    setIsCalibrating(true);
    setIsCalibrated(false);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsCalibrating(false);
          setIsCalibrated(true);
          toast({
            title: 'Calibration Complete',
            description: 'Your baseline has been successfully set.',
            action: <CheckCircle className="text-green-500" />,
          });
          return 100;
        }
        return prev + 10;
      });
    }, 500);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>System Calibration</CardTitle>
        <CardDescription>Calibrate the system to your personal baseline.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center space-y-4">
        {isCalibrating ? (
          <>
            <Progress value={progress} className="w-full" />
            <p className="text-sm text-muted-foreground">Hold still, collecting sensor data...</p>
          </>
        ) : isCalibrated ? (
          <div className="flex flex-col items-center space-y-2 text-center">
            <CheckCircle className="h-12 w-12 text-green-500" />
            <p className="font-semibold">System Calibrated</p>
            <p className="text-xs text-muted-foreground">Last calibrated: Today</p>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-2">
            <SlidersHorizontal className="h-12 w-12 text-muted-foreground" />
            <p>Ready to calibrate</p>
          </div>
        )}

        <Button onClick={handleCalibration} disabled={isCalibrating} className="w-full">
          {isCalibrating ? 'Calibrating...' : isCalibrated ? 'Re-calibrate' : 'Start Calibration'}
          {!isCalibrating && <Zap className="ml-2 h-4 w-4" />}
        </Button>
      </CardContent>
    </Card>
  );
}
