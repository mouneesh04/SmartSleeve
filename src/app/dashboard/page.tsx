'use client';

import { useState } from 'react';
import CalibrationCard from '@/components/dashboard/calibration-card';
import LiveExpansionChart from '@/components/dashboard/live-expansion-chart';
import MuscleHeatmap from '@/components/dashboard/muscle-heatmap';
import RecentAlerts from '@/components/dashboard/recent-alerts';
import SeverityScoreMeter from '@/components/dashboard/severity-score-meter';
import SymmetryTiltGauges from '@/components/dashboard/symmetry-tilt-gauges';
import WeeklyStrainChart from '@/components/dashboard/weekly-strain-chart';
import HardwareConnector from '@/components/dashboard/hardware-connector';
import { useSimulatedData } from '@/hooks/use-simulated-data';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

export default function DashboardPage() {
  const { user } = useUser();
  const db = useFirestore();

  // Simulated data for initial state or when hardware is offline
  const simulated = useSimulatedData();

  // Local state for live hardware data
  const [hardwareValues, setHardwareValues] = useState<{
    expansion: number;
    tilt: number;
    pressure: number;
    muscleZone: string;
    isLive: boolean;
  }>({
    expansion: 0,
    tilt: 0,
    pressure: 0,
    muscleZone: 'None',
    isLive: false,
  });

  const handleHardwareData = (data: any) => {
    setHardwareValues({
      ...data,
      isLive: true,
    });
  };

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

  // Determine which values to use: Hardware if live, otherwise Simulated
  const currentSeverity = hardwareValues.isLive 
    ? (hardwareValues.expansion + Math.abs(hardwareValues.tilt) * 2) / 2 // Simple derived score
    : simulated.severity;

  const currentExpansionData = hardwareValues.isLive 
    ? [{ time: 'now', expansion: hardwareValues.expansion }, ...simulated.liveExpansion.slice(0, 9)]
    : simulated.liveExpansion;

  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div className="lg:col-span-1 space-y-4">
        <HardwareConnector onDataReceived={handleHardwareData} />
        <SeverityScoreMeter score={currentSeverity} />
      </div>
      
      <div className="lg:col-span-1">
        <SymmetryTiltGauges 
          symmetry={hardwareValues.isLive ? 95 : simulated.symmetry} 
          tilt={hardwareValues.isLive ? hardwareValues.tilt : simulated.tilt} 
        />
      </div>

      <div className="lg:col-span-2">
        <CalibrationCard />
      </div>

      <div className="lg:col-span-4">
        <LiveExpansionChart data={currentExpansionData} />
      </div>

      <div className="lg:col-span-2">
        <WeeklyStrainChart data={simulated.weeklyStrain} />
      </div>

      <div className="lg:col-span-1">
        <MuscleHeatmap data={simulated.heatmapData} />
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
