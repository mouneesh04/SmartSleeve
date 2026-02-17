'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { MuscleHeatmapData } from '@/lib/types';

const musclePositions: { [key: string]: { top: string; left: string } } = {
  bicep_left: { top: '30%', left: '38%' },
  bicep_right: { top: '30%', left: '56%' },
  tricep_left: { top: '33%', left: '32%' },
  tricep_right: { top: '33%', left: '62%' },
  deltoid_left: { top: '22%', left: '30%' },
  deltoid_right: { top: '22%', left: '62%' },
};

function getDotColor(value: number) {
  if (value > 75) return 'bg-red-500';
  if (value > 50) return 'bg-orange-500';
  if (value > 25) return 'bg-yellow-400';
  return 'bg-green-500';
}

export default function MuscleHeatmap({ data }: { data: MuscleHeatmapData }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Muscle Zone Heatmap</CardTitle>
        <CardDescription>Strain distribution across monitored muscle groups.</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-center pt-2">
        <div className="relative w-48 h-64">
          <svg
            viewBox="0 0 100 150"
            className="w-full h-full text-muted-foreground"
            fill="currentColor"
          >
            {/* Head */}
            <circle cx="50" cy="15" r="10" />
            {/* Torso */}
            <path d="M 35,25 C 35,25 30,50 30,70 L 70,70 C 70,50 65,25 65,25 Z" />
            {/* Arms */}
            <path d="M 35,25 C 30,50 20,55 20,80 L 30,80 L 30,70" />
            <path d="M 65,25 C 70,50 80,55 80,80 L 70,80 L 70,70" />
          </svg>
          {Object.entries(data).map(([key, value]) => {
            const pos = musclePositions[key];
            if (!pos) return null;
            return (
              <div
                key={key}
                className="absolute w-4 h-4 rounded-full transition-all"
                style={{
                  top: pos.top,
                  left: pos.left,
                  backgroundColor: getDotColor(value),
                  transform: 'translate(-50%, -50%)',
                  opacity: 0.7,
                }}
              />
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
