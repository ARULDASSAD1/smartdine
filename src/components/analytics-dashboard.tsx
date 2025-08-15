'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import { turnoverData } from '@/lib/data';
import { AnalyticsAgent } from './analytics-agent';

const chartConfig = {
  turnover: {
    label: 'Turnover Time (min)',
    color: 'hsl(var(--accent))',
  },
};

export default function AnalyticsDashboard() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
        <div className="lg:col-span-2">
            <AnalyticsAgent />
        </div>
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Table Turnover Time</CardTitle>
                <CardDescription>Average table turnover time per day for the last week.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
                <BarChart data={turnoverData} accessibilityLayer>
                    <CartesianGrid vertical={false} />
                    <XAxis
                    dataKey="day"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    />
                    <YAxis 
                        tickLine={false}
                        axisLine={false}
                        tickMargin={10}
                        label={{ value: 'Minutes', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                    />
                    <Bar dataKey="Turnover Time (min)" fill="var(--color-turnover)" radius={4} />
                </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    </div>
  );
}
