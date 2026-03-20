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
    <div className="flex flex-col items-center flex-1">
      <ChartContainer config={config} className="mx-auto aspect-square h-32 w-full">
        <RadialBarChart
          data={chartData}
          startAngle={90}
          endAngle={90 + (360 * (Math.min(value, max) / max))}
          innerRadius="75%"
          outerRadius="100%"
          barSize={10}
        >
          <PolarGrid gridType="circle" radialLines={false} stroke="none" polarRadius={[45, 35]} />
          <RadialBar dataKey="value" background cornerRadius={5} />
          <Label
            content={({ viewBox }) => {
              if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                return (
                  <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                    <tspan x={viewBox.cx} y={(viewBox.cy || 0)} className="fill-foreground text-xl font-bold">
                      {value.toFixed(0)}
                      <tspan className="text-[10px] font-normal">{units}</tspan>
                    </tspan>
                  </text>
                );
              }
            }}
          />
        </RadialBarChart>
      </ChartContainer>
      <p className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground -mt-4">{label}</p>
    </div>
  );
}

export default function SymmetryTiltGauges({ symmetry, tilt }: { symmetry: number; tilt: number }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Form Analysis</CardTitle>
        <CardDescription>Real-time posture monitoring.</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-around items-center pt-0 pb-6">
        <Gauge value={symmetry} config={symmetryChartConfig} label="Symmetry" units="%" max={100} />
        <Gauge value={Math.abs(tilt)} config={tiltChartConfig} label="Tilt" units="°" max={90} />
      </CardContent>
    </Card>
  );
}
