'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from '@/components/ui/chart';
import type { WeeklyStrainData } from '@/lib/types';

const chartConfig = {
  strain: {
    label: 'Total Strain',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

export default function WeeklyStrainChart({ data }: { data: WeeklyStrainData }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Strain Trends</CardTitle>
        <CardDescription>Aggregated strain scores from the past week.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-60 w-full">
          <BarChart data={data} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <YAxis />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
            <Bar dataKey="strain" fill="var(--color-strain)" radius={8} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
