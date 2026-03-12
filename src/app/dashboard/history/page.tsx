'use client';

import { AlertTriangle, Info, XCircle, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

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

const badgeVariants = {
  Low: 'secondary',
  Medium: 'default',
  High: 'destructive',
} as const;

export default function HistoryPage() {
  const { user } = useUser();
  const db = useFirestore();

  const alertsQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'userProfiles', user.uid, 'alerts'),
      orderBy('timestamp', 'desc'),
      limit(50)
    );
  }, [db, user?.uid]);

  const { data: alerts, isLoading } = useCollection(alertsQuery);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mt-4">
      <Card>
        <CardHeader>
          <CardTitle>Alert History</CardTitle>
          <CardDescription>A log of all biomechanical alerts recorded by the system.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Risk Level</TableHead>
                <TableHead>Muscle Zone</TableHead>
                <TableHead>Message</TableHead>
                <TableHead className="text-right">Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alerts && alerts.length > 0 ? (
                alerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell>
                      <Badge variant={badgeVariants[alert.riskLevel as keyof typeof badgeVariants]} className={cn('gap-1', riskColors[alert.riskLevel as keyof typeof riskColors])}>
                        {riskIcons[alert.riskLevel as keyof typeof riskIcons]}
                        {alert.riskLevel}
                      </Badge>
                    </TableCell>
                    <TableCell>{alert.muscleZone}</TableCell>
                    <TableCell>{alert.message}</TableCell>
                    <TableCell className="text-right">
                      {alert.timestamp?.toDate ? alert.timestamp.toDate().toLocaleString() : alert.timestamp}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    No alerts recorded yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
