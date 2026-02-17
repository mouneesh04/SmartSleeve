'use client';

import { useState, useEffect } from 'react';
import type { LiveExpansionData, WeeklyStrainData, Alert, MuscleHeatmapData } from '@/lib/types';

const muscleZones = ['Bicep', 'Tricep', 'Deltoid', 'Pectoral', 'Latissimus', 'Quadricep', 'Hamstring'];

const generateRandomAlert = (id: number): Alert => ({
  id,
  riskLevel: (['Low', 'Medium', 'High'] as const)[Math.floor(Math.random() * 3)],
  muscleZone: muscleZones[Math.floor(Math.random() * muscleZones.length)],
  message: `Unusual strain pattern detected.`,
  timestamp: new Date().toLocaleTimeString(),
});

export function useSimulatedData() {
  const [liveExpansion, setLiveExpansion] = useState<LiveExpansionData>([]);
  const [severity, setSeverity] = useState(0);
  const [symmetry, setSymmetry] = useState(0);
  const [tilt, setTilt] = useState(0);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [heatmapData, setHeatmapData] = useState<MuscleHeatmapData>({
    bicep_left: 0,
    bicep_right: 0,
    tricep_left: 0,
    tricep_right: 0,
    deltoid_left: 0,
    deltoid_right: 0,
  });

  const weeklyStrain: WeeklyStrainData = [
    { day: 'Mon', strain: 350 },
    { day: 'Tue', strain: 410 },
    { day: 'Wed', strain: 380 },
    { day: 'Thu', strain: 520 },
    { day: 'Fri', strain: 450 },
    { day: 'Sat', strain: 210 },
    { day: 'Sun', strain: 150 },
  ];

  useEffect(() => {
    // Set initial random values on client mount to avoid hydration errors
    setLiveExpansion(
      Array.from({ length: 10 }, (_, i) => ({
        time: `${10 - i}s ago`,
        expansion: Math.random() * 20 + 70,
      }))
    );
    setSeverity(35);
    setSymmetry(92);
    setTilt(5);
    setAlerts([generateRandomAlert(1), generateRandomAlert(2)]);
    setHeatmapData({
      bicep_left: 20,
      bicep_right: 25,
      tricep_left: 10,
      tricep_right: 15,
      deltoid_left: 30,
      deltoid_right: 28,
    });

    const interval = setInterval(() => {
      // Update live expansion
      setLiveExpansion((prev) => {
        const newPoint = {
          time: 'now',
          expansion: Math.random() * 20 + 70 + Math.sin(Date.now() / 2000) * 5,
        };
        const updated = [newPoint, ...prev.slice(0, 9)];
        return updated.map((p, i) => ({ ...p, time: i === 0 ? 'now' : `${i * 2}s ago` }));
      });

      // Update gauges
      setSeverity((prev) => Math.min(100, Math.max(0, prev + (Math.random() - 0.5) * 10)));
      setSymmetry((prev) => Math.min(100, Math.max(0, prev + (Math.random() - 0.5) * 4)));
      setTilt((prev) => Math.min(20, Math.max(-20, prev + (Math.random() - 0.5) * 2)));

      // Update heatmap
      setHeatmapData((prev) => {
        const newHeatmap: MuscleHeatmapData = {};
        Object.keys(prev).forEach((key) => {
          newHeatmap[key] = Math.min(100, Math.max(0, prev[key] + (Math.random() - 0.45) * 10));
        });
        return newHeatmap;
      });

      // Potentially add a new alert
      if (Math.random() < 0.1) {
        setAlerts((prev) => {
          const maxId = prev.length > 0 ? Math.max(...prev.map((a) => a.id)) : 0;
          const newAlert = generateRandomAlert(maxId + 1);
          return [newAlert, ...prev].slice(0, 5);
        });
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return { liveExpansion, weeklyStrain, severity, symmetry, tilt, alerts, heatmapData };
}
