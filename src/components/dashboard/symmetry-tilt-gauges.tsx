'use client';

import { RadialBarChart, PolarGrid, RadialBar, Label } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartConfig } from '@/components/ui/chart';

const symmetryChartConfig = {
  symmetry: { label: 'Symmetry' },
  value: { color: 'hsl(var(--primary))' },
} satisfies ChartConfig;

const tiltChartConfig = {
  tilt: { label: 'Tilt' },
  value: { color: 'hsl(var(--accent))' },
} satisfies ChartConfig;

function Gauge({
  value,
  config,
  label,
  units,
  max,
}: {
  value: number;
  config: ChartConfig;
  label: string;
  units: string;
  max: number;
}) {
  const chartData = [{ name: 'value', value, fill: 'var(--color-value)' }];
  return (
    <div className="flex flex-col items-center">
      <ChartContainer config={config} className="mx-auto aspect-square h-32">
        <RadialBarChart
          data={chartData}
          startAngle={-90}
          endAngle={90}
          innerRadius="80%"
          outerRadius="110%"
          barSize={12}
          cy="70%"
        >
          <PolarGrid gridType="circle" radialLines={false} stroke="none" polarRadius={[86, 74]} />
          <RadialBar dataKey="value" background cornerRadius={10} domain={[0, max]} />
          <Label
            content={({ viewBox }) => {
              if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                return (
                  <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                    <tspan x={viewBox.cx} y={(viewBox.cy || 0)} className="fill-foreground text-2xl font-bold">
                      {value.toFixed(0)}
                      {units}
                    </tspan>
                  </text>
                );
              }
            }}
          />
        </RadialBarChart>
      </ChartContainer>
      <p className="text-sm font-medium text-muted-foreground -mt-4">{label}</p>
    </div>
  );
}

export default function SymmetryTiltGauges({ symmetry, tilt }: { symmetry: number; tilt: number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Form Analysis</CardTitle>
        <CardDescription>Real-time load symmetry and posture tilt.</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-around items-center pt-2">
        <Gauge value={symmetry} config={symmetryChartConfig} label="Load Symmetry" units="%" max={100} />
        <Gauge value={Math.abs(tilt)} config={tiltChartConfig} label="Posture Tilt" units="°" max={20} />
      </CardContent>
    </Card>
  );
}
