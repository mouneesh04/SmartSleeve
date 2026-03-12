'use client';

import CalibrationCard from '@/components/dashboard/calibration-card';
import LiveExpansionChart from '@/components/dashboard/live-expansion-chart';
import MuscleHeatmap from '@/components/dashboard/muscle-heatmap';
import RecentAlerts from '@/components/dashboard/recent-alerts';
import SeverityScoreMeter from '@/components/dashboard/severity-score-meter';
import SymmetryTiltGauges from '@/components/dashboard/symmetry-tilt-gauges';
import WeeklyStrainChart from '@/components/dashboard/weekly-strain-chart';
import { useSimulatedData } from '@/hooks/use-simulated-data';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

export default function DashboardPage() {
  const { user } = useUser();
  const db = useFirestore();

  // Simulated data for live charts (real sensors usually push at high frequency)
  const { liveExpansion, weeklyStrain, severity, symmetry, tilt, heatmapData } = useSimulatedData();

  // Real data for alerts from Firestore
  const alertsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'userProfiles', user.uid, 'alerts'),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
  }, [db, user?.uid]);

  const { data: realAlerts, isLoading: isAlertsLoading } = useCollection(alertsQuery);

  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div className="lg:col-span-1">
        <SeverityScoreMeter score={severity} />
      </div>
      <div className="lg:col-span-1">
        <SymmetryTiltGauges symmetry={symmetry} tilt={tilt} />
      </div>
      <div className="lg:col-span-2">
        <CalibrationCard />
      </div>
      <div className="lg:col-span-4">
        <LiveExpansionChart data={liveExpansion} />
      </div>
      <div className="lg:col-span-2">
        <WeeklyStrainChart data={weeklyStrain} />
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
