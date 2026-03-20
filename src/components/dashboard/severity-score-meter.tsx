'use client';

import { TrendingUp } from 'lucide-react';
import { Label, PolarGrid, RadialBar, RadialBarChart } from 'recharts';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';

const chartConfig = {
  score: {
    label: 'Score',
  },
  low: {
    label: 'Low',
    color: 'hsl(var(--chart-2))',
  },
  medium: {
    label: 'Medium',
    color: 'hsl(var(--chart-4))',
  },
  high: {
    label: 'High',
    color: 'hsl(var(--destructive))',
  },
} satisfies ChartConfig;

export default function SeverityScoreMeter({ score }: { score: number }) {
  const level = score < 40 ? 'low' : score < 70 ? 'medium' : 'high';
  const chartData = [{ name: 'score', value: score, fill: `var(--color-${level})` }];

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="items-center pb-0">
        <CardTitle>Severity Score</CardTitle>
        <CardDescription>{chartConfig[level].label} Risk Detected</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer config={chartConfig} className="mx-auto aspect-square h-full max-h-[200px]">
          <RadialBarChart
            data={chartData}
            startAngle={90}
            endAngle={90 + (360 * (score / 100))}
            innerRadius="80%"
            outerRadius="110%"
            barSize={16}
          >
            <PolarGrid
              gridType="circle"
              radialLines={false}
              stroke="none"
              className="first:fill-muted last:fill-background"
              polarRadius={[86, 74]}
            />
            <RadialBar dataKey="value" background cornerRadius={10} />
            <Label
              content={({ viewBox }) => {
                if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                  return (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy}
                        className="fill-foreground text-4xl font-bold"
                      >
                        {score.toFixed(0)}
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy || 0) + 20}
                        className="fill-muted-foreground text-xs"
                      >
                        /100
                      </tspan>
                    </text>
                  );
                }
              }}
            />
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm pt-2">
        <div className="flex items-center gap-2 font-medium leading-none">
          Live monitoring active <TrendingUp className="h-4 w-4" />
        </div>
        <div className="leading-none text-muted-foreground text-[10px]">Showing real-time risk assessment</div>
      </CardFooter>
    </Card>
  );
}
