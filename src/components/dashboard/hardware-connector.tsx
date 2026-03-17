'use client';

import { useState, useEffect, useRef } from 'react';
import { Cpu, Link as LinkIcon, Unlink, Activity, AlertCircle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface HardwareData {
  expansion: number;
  tilt: number;
  pressure: number;
  muscleZone: string;
}

interface HardwareConnectorProps {
  onDataReceived: (data: HardwareData) => void;
}

export default function HardwareConnector({ onDataReceived }: HardwareConnectorProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const portRef = useRef<any>(null);
  const readerRef = useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (typeof window !== 'undefined' && !('serial' in navigator)) {
      setIsSupported(false);
    }
  }, []);

  const connect = async () => {
    setPermissionError(null);
    try {
      // Check if we are in an iframe which often blocks Serial API
      if (window.self !== window.top) {
        console.warn('Serial API might be restricted in an iframe.');
      }

      // @ts-ignore - Serial API might not be in types yet
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 115200 });
      portRef.current = port;
      setIsConnected(true);
      
      toast({
        title: 'Hardware Connected',
        description: 'Successfully established link with ESP32 Dev Module.',
      });

      readLoop();
    } catch (err: any) {
      console.error('Connection failed', err);
      
      // Handle the Permissions Policy error specifically
      if (err.name === 'SecurityError' || err.message?.includes('permissions policy')) {
        setPermissionError('Hardware access is blocked by the browser policy in this preview. Please open the app in a new tab to connect your device.');
      } else {
        toast({
          variant: 'destructive',
          title: 'Connection Failed',
          description: err.message || 'Could not open serial port. Make sure no other app (like Arduino IDE) is using it.',
        });
      }
    }
  };

  const disconnect = async () => {
    if (readerRef.current) {
      try {
        await readerRef.current.cancel();
      } catch (e) {}
    }
    if (portRef.current) {
      try {
        await portRef.current.close();
      } catch (e) {
        console.error('Error closing port', e);
      }
    }
    setIsConnected(false);
    portRef.current = null;
    readerRef.current = null;
  };

  const readLoop = async () => {
    while (portRef.current && portRef.current.readable) {
      // @ts-ignore
      const textDecoder = new TextDecoderStream();
      const readableStreamClosed = portRef.current.readable.pipeTo(textDecoder.writable);
      const reader = textDecoder.readable.getReader();
      readerRef.current = reader;

      try {
        let buffer = '';
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          
          buffer += value;
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmedLine = line.trim();
            if (!trimmedLine) continue;

            const parts = trimmedLine.split(/\s+/);
            const dataMap: Record<string, number> = {};
            
            parts.forEach(part => {
              if (part.includes(':')) {
                const [key, val] = part.split(':');
                if (key && val) {
                  dataMap[key.trim()] = parseFloat(val);
                }
              }
            });

            if (Object.keys(dataMap).length > 0) {
              const flexSum = (dataMap['Flex1'] || 0) + (dataMap['Flex2'] || 0) + (dataMap['Flex3'] || 0) + (dataMap['Flex4'] || 0);
              const flexCount = [dataMap['Flex1'], dataMap['Flex2'], dataMap['Flex3'], dataMap['Flex4']].filter(v => v !== undefined).length || 1;
              const expansion = (flexSum / flexCount) / 10.23;

              const pressure = (dataMap['FSR2'] || dataMap['FSR1'] || 0) / 10.23;

              const Ax = dataMap['Ax'] || 0;
              const tilt = (Ax / 16384) * 90;

              onDataReceived({
                expansion: Math.min(100, expansion),
                tilt: tilt,
                pressure: Math.min(100, pressure),
                muscleZone: 'Bicep/Tricep'
              });
            }
          }
        }
      } catch (err) {
        console.error('Read error', err);
        break;
      } finally {
        reader.releaseLock();
      }
    }
    setIsConnected(false);
  };

  if (!isSupported) {
    return (
      <Card className="border-destructive/50 bg-destructive/10">
        <CardHeader className="p-4">
          <div className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            <CardTitle className="text-sm">Browser Unsupported</CardTitle>
          </div>
          <CardDescription>
            Web Serial is only supported in Chrome, Edge, or Opera.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className={isConnected ? 'border-primary shadow-md' : ''}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className={isConnected ? 'text-primary animate-pulse' : 'text-muted-foreground'} />
            <CardTitle className="text-lg">Wearable Link</CardTitle>
          </div>
          <Badge variant={isConnected ? 'default' : 'secondary'} className="gap-1">
            {isConnected ? <Activity className="h-3 w-3" /> : null}
            {isConnected ? 'LIVE' : 'OFFLINE'}
          </Badge>
        </div>
        <CardDescription>
          Connected via USB at 115200 baud.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {permissionError ? (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Hardware Blocked</AlertTitle>
            <AlertDescription className="text-xs space-y-3">
              <p>{permissionError}</p>
              <Button 
                variant="destructive" 
                size="sm" 
                className="w-full text-xs font-bold" 
                onClick={() => window.open(window.location.href, '_blank')}
              >
                <ExternalLink className="mr-2 h-3 w-3" /> Open in New Tab to Pair
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}
        
        {isConnected ? (
          <Button variant="outline" className="w-full" onClick={disconnect}>
            <Unlink className="mr-2 h-4 w-4" /> Disconnect Device
          </Button>
        ) : (
          <Button className="w-full" onClick={connect} disabled={!!permissionError}>
            <LinkIcon className="mr-2 h-4 w-4" /> Pair with SmartSleeve
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
