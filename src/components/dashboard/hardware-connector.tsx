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
  const [isInIframe, setIsInIframe] = useState(false);
  const portRef = useRef<any>(null);
  const readerRef = useRef<any>(null);
  const { toast } = useToast();
  
  // Use a ref to keep track of the latest callback to avoid stale closures in the read loop
  const onDataReceivedRef = useRef(onDataReceived);
  useEffect(() => {
    onDataReceivedRef.current = onDataReceived;
  }, [onDataReceived]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsSupported('serial' in navigator);
      setIsInIframe(window.self !== window.top);
    }
  }, []);

  const connect = async () => {
    setPermissionError(null);
    try {
      // @ts-ignore - Serial API might not be in types yet
      const port = await navigator.serial.requestPort();
      
      try {
        await port.open({ baudRate: 115200 });
      } catch (openErr: any) {
        if (openErr.name === 'NetworkError' || openErr.message.includes('Failed to open')) {
          toast({
            variant: 'destructive',
            title: 'Port Busy',
            description: 'Could not open port. Please close the Arduino Serial Monitor and try again.',
          });
          return;
        }
        throw openErr;
      }

      portRef.current = port;
      setIsConnected(true);
      
      toast({
        title: 'Hardware Connected',
        description: 'Successfully established link with SmartSleeve.',
      });

      readLoop();
    } catch (err: any) {
      if (err.name === 'SecurityError' || err.message?.toLowerCase().includes('permissions policy')) {
        setPermissionError('Browser security policy blocks hardware access. Please open the app in a new tab.');
      } else if (err.name !== 'NotFoundError' && err.name !== 'AbortError') {
        toast({
          variant: 'destructive',
          title: 'Connection Failed',
          description: err.message || 'Could not connect to device.',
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
      } catch (e) {}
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

            // Robust Regex Parser for "Key: Value" or "Key Value"
            const dataMap: Record<string, number> = {};
            const regex = /([a-zA-Z0-9]+)[:\s]+([0-9.-]+)/gi;
            let match;
            while ((match = regex.exec(trimmedLine)) !== null) {
              dataMap[match[1].toLowerCase()] = parseFloat(match[2]);
            }

            if (Object.keys(dataMap).length > 0) {
              // Logic for Flex Sensors (Expansion)
              const flexKeys = Object.keys(dataMap).filter(k => k.startsWith('flex'));
              const flexSum = flexKeys.reduce((acc, k) => acc + dataMap[k], 0);
              const expansion = flexKeys.length > 0 ? (flexSum / flexKeys.length) / 10.23 : dataMap['expansion'] || 0; 
              
              // Logic for FSR Sensors (Pressure)
              const pressureKeys = Object.keys(dataMap).filter(k => 
                k.startsWith('fsr') || 
                ['p', 'pressure', 'load', 'force', 'weight'].includes(k)
              );
              const pressureMax = pressureKeys.length > 0 
                ? Math.max(...pressureKeys.map(k => dataMap[k])) 
                : 0;
              const pressureNormalized = pressureMax / 10.23;

              // Logic for IMU (Tilt)
              const Ax = dataMap['ax'] || dataMap['tilt'] || 0;
              const tilt = (Ax / 16384) * 90; 

              onDataReceivedRef.current({
                expansion: Math.min(100, Math.max(0, expansion)),
                tilt: Math.max(-90, Math.min(90, tilt)),
                pressure: Math.min(100, Math.max(0, pressureNormalized)),
                muscleZone: 'bicep_right'
              });
            }
          }
        }
      } catch (err) {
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
            <CardTitle className="text-sm">Web Serial Unsupported</CardTitle>
          </div>
          <CardDescription>
            Please use a Chrome or Edge browser.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className={isConnected ? 'border-primary shadow-lg ring-1 ring-primary/20' : ''}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className={isConnected ? 'text-primary animate-pulse' : 'text-muted-foreground'} />
            <CardTitle className="text-lg">SmartSleeve Link</CardTitle>
          </div>
          <Badge variant={isConnected ? 'default' : 'secondary'} className="gap-1">
            {isConnected ? <Activity className="h-3 w-3" /> : null}
            {isConnected ? 'CONNECTED' : 'OFFLINE'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {permissionError || isInIframe ? (
          <Alert variant="destructive" className="bg-destructive/5">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Action Required</AlertTitle>
            <AlertDescription className="text-xs space-y-3 pt-1">
              <p>Hardware access is restricted in this view.</p>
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
            <Unlink className="mr-2 h-4 w-4" /> Terminate Link
          </Button>
        ) : (
          <Button 
            className="w-full shadow-lg shadow-primary/20" 
            onClick={connect} 
            disabled={permissionError !== null || isInIframe}
          >
            <LinkIcon className="mr-2 h-4 w-4" /> Pair with SmartSleeve
          </Button>
        )}
      </CardContent>
    </Card>
  );
}