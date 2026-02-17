import Link from 'next/link';
import { AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Alert } from '@/lib/types';
import { cn } from '@/lib/utils';

const riskIcons = {
  Low: <Info className="h-4 w-4" />,
  Medium: <AlertTriangle className="h-4 w-4" />,
  High: <XCircle className="h-4 w-4" />,
};

const riskColors = {
  Low: 'text-blue-400',
  Medium: 'text-yellow-400',
  High: 'text-red-500',
};

export default function RecentAlerts({ alerts }: { alerts: Alert[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Alerts</CardTitle>
          <CardDescription>Latest high-risk events detected.</CardDescription>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard/history">View All</Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {alerts.length > 0 ? (
            alerts.map((alert) => (
              <div key={alert.id} className="flex items-start gap-4">
                <div className={cn('mt-1', riskColors[alert.riskLevel])}>{riskIcons[alert.riskLevel]}</div>
                <div className="flex-1">
                  <p className="font-semibold">
                    {alert.riskLevel} Risk: {alert.muscleZone}
                  </p>
                  <p className="text-sm text-muted-foreground">{alert.message}</p>
                </div>
                <p className="text-xs text-muted-foreground">{alert.timestamp}</p>
              </div>
            ))
          ) : (
            <div className="text-center text-muted-foreground py-8">
              <CheckCircle className="mx-auto h-8 w-8 text-green-500" />
              <p className="mt-2">No alerts. All systems normal.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
