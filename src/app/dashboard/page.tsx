'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import CalibrationCard from '@/components/dashboard/calibration-card';
import LiveExpansionChart from '@/components/dashboard/live-expansion-chart';
import MuscleHeatmap from '@/components/dashboard/muscle-heatmap';
import RecentAlerts from '@/components/dashboard/recent-alerts';
import SeverityScoreMeter from '@/components/dashboard/severity-score-meter';
import SymmetryTiltGauges from '@/components/dashboard/symmetry-tilt-gauges';
import WeeklyStrainChart from '@/components/dashboard/weekly-strain-chart';
import HardwareConnector from '@/components/dashboard/hardware-connector';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, addDoc, serverTimestamp } from 'firebase/firestore';
import { Loader2, Info } from 'lucide-react';
import { calculateSeverityScore } from '@/lib/algorithms';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const lastAlertTime = useRef(0);

  // Local state for live hardware data
  const [hardwareValues, setHardwareValues] = useState({
    expansion: 0,
    tilt: 0,
    pressure: 0,
    muscleZone: 'None',
    isLive: false,
  });

  // Keep a buffer for the live chart (storing raw values for flexibility)
  const [expansionHistory, setExpansionHistory] = useState<{ time: string; expansion: number }[]>([]);

  // Enforce authentication
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  // Fetch the latest baseline data to normalize live readings
  const baselineQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'userProfiles', user.uid, 'baselineData'),
      orderBy('createdAt', 'desc'),
      limit(1)
    );
  }, [db, user?.uid]);

  const { data: baselineData } = useCollection(baselineQuery);
  const activeBaseline = baselineData?.[0];

  const handleHardwareData = useCallback((data: any) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    setHardwareValues({
      ...data,
      isLive: true,
    });

    setExpansionHistory((prev) => {
      const newPoint = { time: timeStr, expansion: data.expansion };
      const updated = [...prev, newPoint];
      return updated.slice(-30); // Keep last 30 data points
    });
  }, []);

  // Real data for alerts from Firestore
  const alertsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'userProfiles', user.uid, 'alerts'),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
  }, [db, user?.uid]);

  const { data: realAlerts } = useCollection(alertsQuery);

  // Normalize live data using baseline
  // If no baseline exists, we default to 0 to prevent "High Risk" alerts before calibration
  const normalizedExpansion = activeBaseline 
    ? Math.max(0, hardwareValues.expansion - activeBaseline.optimalExpansion)
    : 0;

  const normalizedPressure = activeBaseline 
    ? Math.max(0, hardwareValues.pressure - activeBaseline.optimalPressure)
    : 0;

  const normalizedTilt = activeBaseline 
    ? hardwareValues.tilt - activeBaseline.optimalTilt
    : 0;

  // Transform raw history into normalized history for the chart
  const normalizedChartData = useMemo(() => {
    return expansionHistory.map(point => ({
      ...point,
      expansion: activeBaseline 
        ? Math.max(0, point.expansion - activeBaseline.optimalExpansion)
        : 0
    }));
  }, [expansionHistory, activeBaseline]);

  // Calculate severity score using normalized inputs
  // We only calculate if we have a baseline and live data
  const currentSeverity = (hardwareValues.isLive && activeBaseline) 
    ? calculateSeverityScore(normalizedExpansion, normalizedPressure, normalizedTilt)
    : 0;

  // Auto-Alert Logic
  useEffect(() => {
    const COOLDOWN_MS = 10000; 
    // Only trigger alerts if we have a valid baseline to avoid false positives
    if (activeBaseline && hardwareValues.isLive && currentSeverity > 75 && Date.now() - lastAlertTime.current > COOLDOWN_MS) {
      if (!user?.uid || !db) return;
      
      lastAlertTime.current = Date.now();
      
      const alertMessage = normalizedPressure > 40 
        ? 'Critical pressure detected! Form correction required.'
        : 'High biomechanical strain detected. Please check your limb positioning.';

      addDoc(collection(db, 'userProfiles', user.uid, 'alerts'), {
        userId: user.uid,
        riskLevel: 'High',
        muscleZone: hardwareValues.muscleZone || 'Active Zone',
        message: alertMessage,
        timestamp: serverTimestamp(),
      });
    }
  }, [currentSeverity, hardwareValues.isLive, hardwareValues.muscleZone, normalizedPressure, user?.uid, db, activeBaseline]);

  const heatmapData = hardwareValues.isLive 
    ? { bicep_right: currentSeverity } 
    : {};

  const emptyWeeklyData = [
    { day: 'Mon', strain: 45 },
    { day: 'Tue', strain: 52 },
    { day: 'Wed', strain: 38 },
    { day: 'Thu', strain: 65 },
    { day: 'Fri', strain: 48 },
    { day: 'Sat', strain: 20 },
    { day: 'Sun', strain: 15 },
  ];

  if (isUserLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <span className="text-lg font-medium text-muted-foreground">Linking Biomechanical Profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {!activeBaseline && hardwareValues.isLive && (
        <div className="md:col-span-2 lg:col-span-4">
          <Alert variant="default" className="bg-primary/10 border-primary/20">
            <Info className="h-4 w-4 text-primary" />
            <AlertDescription className="text-sm font-medium">
              Hardware detected. Please complete <strong>System Calibration</strong> below to enable accurate risk monitoring.
            </AlertDescription>
          </Alert>
        </div>
      )}

      <div className="lg:col-span-1 space-y-4">
        <HardwareConnector onDataReceived={handleHardwareData} />
        <SeverityScoreMeter score={currentSeverity} />
      </div>
      
      <div className="lg:col-span-1">
        <SymmetryTiltGauges 
          symmetry={hardwareValues.isLive ? 100 - (Math.abs(normalizedTilt) * 2.5) : 0} 
          tilt={hardwareValues.isLive ? normalizedTilt : 0} 
        />
      </div>

      <div className="lg:col-span-2">
        <CalibrationCard currentValues={hardwareValues} />
      </div>

      <div className="lg:col-span-4">
        <LiveExpansionChart data={normalizedChartData} />
      </div>

      <div className="lg:col-span-2">
        <WeeklyStrainChart data={emptyWeeklyData} />
      </div>

      <div className="lg:col-span-1">
        <MuscleHeatmap data={heatmapData} />
      </div>

      <div className="lg:col-span-1">
        <RecentAlerts 
          alerts={realAlerts?.map(a => ({
            ...a,
            timestamp: a.timestamp?.toDate ? a.timestamp.toDate().toLocaleTimeString() : a.timestamp
          })) || []} 
        />
      </div>
    </div>
  );
}
