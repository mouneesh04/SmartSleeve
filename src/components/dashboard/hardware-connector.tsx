'use client';

import { useState, useEffect, useRef } from 'react';
import { Cpu, Link as LinkIcon, Unlink, Activity, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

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
  const portRef = useRef<any>(null);
  const readerRef = useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (typeof window !== 'undefined' && !('serial' in navigator)) {
      setIsSupported(false);
    }
  }, []);

  const connect = async () => {
    try {
      // @ts-ignore - Serial API might not be in types yet
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 115200 }); // Matches your Arduino IDE setting
      portRef.current = port;
      setIsConnected(true);
      
      toast({
        title: 'Hardware Connected',
        description: 'Successfully established link with ESP32 Dev Module.',
      });

      readLoop();
    } catch (err) {
      console.error('Connection failed', err);
      toast({
        variant: 'destructive',
        title: 'Connection Failed',
        description: 'Could not open serial port. Make sure no other app (like Arduino IDE) is using it.',
      });
    }
  };

  const disconnect = async () => {
    if (readerRef.current) {
      await readerRef.current.cancel();
    }
    if (portRef.current) {
      await portRef.current.close();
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

            // Parsing: "Flex1: 819  Flex2: 710 ... Ax: -1804  Ay: 4524  Az: -16068"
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
              // Normalize data for the dashboard (0-100 range)
              // Expansion: Average of active Flex sensors (Flex1 to Flex4)
              const flexSum = (dataMap['Flex1'] || 0) + (dataMap['Flex2'] || 0) + (dataMap['Flex3'] || 0) + (dataMap['Flex4'] || 0);
              const flexCount = [dataMap['Flex1'], dataMap['Flex2'], dataMap['Flex3'], dataMap['Flex4']].filter(v => v !== undefined).length || 1;
              const expansion = (flexSum / flexCount) / 10.23; // Normalize 10-bit ADC to 100

              // Pressure: FSR1 or FSR2
              const pressure = (dataMap['FSR2'] || dataMap['FSR1'] || 0) / 10.23;

              // Tilt: Simplified Ax mapping (MPU6050 range is ~16384 for 1g)
              const Ax = dataMap['Ax'] || 0;
              const tilt = (Ax / 16384) * 90; // Approx degrees of tilt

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
      } finally {
        reader.releaseLock();
      }
    }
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
      <CardContent>
        {isConnected ? (
          <Button variant="outline" className="w-full" onClick={disconnect}>
            <Unlink className="mr-2 h-4 w-4" /> Disconnect Device
          </Button>
        ) : (
          <Button className="w-full" onClick={connect}>
            <LinkIcon className="mr-2 h-4 w-4" /> Pair with SmartSleeve
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
