'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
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
import { Loader2 } from 'lucide-react';
import { calculateSeverityScore } from '@/lib/algorithms';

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

  // Keep a buffer for the live chart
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
  // We calculate the 'Delta' (Live - Baseline) so that resting state = 0 severity
  const normalizedExpansion = activeBaseline 
    ? Math.max(0, hardwareValues.expansion - activeBaseline.optimalExpansion)
    : hardwareValues.expansion;

  const normalizedPressure = activeBaseline 
    ? Math.max(0, hardwareValues.pressure - activeBaseline.optimalPressure)
    : hardwareValues.pressure;

  const normalizedTilt = activeBaseline 
    ? hardwareValues.tilt - activeBaseline.optimalTilt
    : hardwareValues.tilt;

  // Calculate severity score using normalized inputs
  const currentSeverity = hardwareValues.isLive 
    ? calculateSeverityScore(normalizedExpansion, normalizedPressure, normalizedTilt)
    : 0;

  // Auto-Alert Logic
  useEffect(() => {
    const COOLDOWN_MS = 10000; 
    if (hardwareValues.isLive && currentSeverity > 75 && Date.now() - lastAlertTime.current > COOLDOWN_MS) {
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
  }, [currentSeverity, hardwareValues.isLive, hardwareValues.muscleZone, normalizedPressure, user?.uid, db]);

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
        <LiveExpansionChart data={expansionHistory} />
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
