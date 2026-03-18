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

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = router = useRouter();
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

  // Calculate severity score dynamically from hardware data
  const normalizedTilt = Math.min(100, Math.abs(hardwareValues.tilt) * 5); 
  
  // Refined weighting: Pressure is the primary driver of acute risk (vibration/spikes)
  const currentSeverity = hardwareValues.isLive 
    ? (hardwareValues.expansion * 0.25 + normalizedTilt * 0.15 + hardwareValues.pressure * 0.6)
    : 0;

  // Auto-Alert Logic: Trigger an alert in Firestore when severity is critical
  useEffect(() => {
    const COOLDOWN_MS = 8000; // Trigger alert every 8 seconds if critical
    if (hardwareValues.isLive && currentSeverity > 70 && Date.now() - lastAlertTime.current > COOLDOWN_MS) {
      if (!user?.uid || !db) return;
      
      lastAlertTime.current = Date.now();
      
      const alertMessage = hardwareValues.pressure > 60 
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
  }, [currentSeverity, hardwareValues.isLive, hardwareValues.muscleZone, hardwareValues.pressure, user?.uid, db]);

  // Map the hardware muscle zone to the heatmap keys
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
          <span className="text-lg font-medium text-muted-foreground">Linking Biomechanical Data...</span>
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
          symmetry={hardwareValues.isLive ? 100 - (normalizedTilt / 2) : 0} 
          tilt={hardwareValues.isLive ? hardwareValues.tilt : 0} 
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