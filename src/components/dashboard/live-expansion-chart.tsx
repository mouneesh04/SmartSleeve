'use client';

import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import type { LiveExpansionData } from '@/lib/types';

const chartConfig = {
  expansion: {
    label: 'Expansion',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

export default function LiveExpansionChart({ data }: { data: LiveExpansionData }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Live Muscle Expansion</CardTitle>
        <CardDescription>Real-time muscle sensor data (normalized).</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
          <AreaChart
            data={data}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
            <defs>
              <linearGradient id="fillExpansion" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-expansion)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-expansion)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <Area
              dataKey="expansion"
              type="natural"
              fill="url(#fillExpansion)"
              fillOpacity={0.4}
              stroke="var(--color-expansion)"
              stackId="a"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
