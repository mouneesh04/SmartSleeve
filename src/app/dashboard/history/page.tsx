import { AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { Alert } from '@/lib/types';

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


const alerts: Alert[] = [
    { id: 10, riskLevel: 'High', muscleZone: 'Tricep', message: 'Sudden high strain detected.', timestamp: '10:32 AM' },
    { id: 9, riskLevel: 'Medium', muscleZone: 'Bicep', message: 'Uneven load distribution.', timestamp: '10:31 AM' },
    { id: 8, riskLevel: 'Low', muscleZone: 'Deltoid', message: 'Slight posture tilt noticed.', timestamp: '10:29 AM' },
    { id: 7, riskLevel: 'High', muscleZone: 'Tricep', message: 'Exceeded strain threshold.', timestamp: '10:25 AM' },
    { id: 6, riskLevel: 'Low', muscleZone: 'Pectoral', message: 'Minor strain variance.', timestamp: '10:22 AM' },
    { id: 5, riskLevel: 'Medium', muscleZone: 'Hamstring', message: 'Abnormal pressure pattern.', timestamp: '10:19 AM' },
];


export default function HistoryPage() {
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
              {alerts.map((alert) => (
                 <TableRow key={alert.id}>
                    <TableCell>
                        <Badge variant={badgeVariants[alert.riskLevel]} className={cn('gap-1', riskColors[alert.riskLevel])}>
                            {riskIcons[alert.riskLevel]}
                            {alert.riskLevel}
                        </Badge>
                    </TableCell>
                    <TableCell>{alert.muscleZone}</TableCell>
                    <TableCell>{alert.message}</TableCell>
                    <TableCell className="text-right">{alert.timestamp}</TableCell>
                 </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
