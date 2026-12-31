import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { AppState, Linking, Platform } from 'react-native';

import type { DriverLocation } from '@/models';

/**
 * off: not needed now. ask: the phone hasn't asked the driver yet. blocked: the driver said no, so only
 * the phone's settings can change it. failed: allowed, but the phone couldn't find where it is.
 */
export type LocationStatus = 'off' | 'ask' | 'blocked' | 'finding' | 'on' | 'failed';

const METRES = 100;
const EVERY = 60_000;
const WHEN_STILL = 5 * 60_000;

/** The preview on claude.ai runs inside another page, which can't use the location. */
const embedded = Platform.OS === 'web' && typeof window !== 'undefined' && window.self !== window.top;

/**
 * Follows the driver while `wanted` is true and the app is open: at most every minute after
 * moving 100 metres, and every 5 minutes when not moving. Each reading goes to `send`.
 */
export function useDriverLocation(wanted: boolean, send: (location: DriverLocation) => void) {
  const [status, setStatus] = useState<LocationStatus>('finding');
  const [location, setLocation] = useState<DriverLocation | null>(null);
  const [open, setOpen] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (next) => setOpen(next === 'active'));
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!wanted || !open) return;
    let stopped = false;
    let watching: Location.LocationSubscription | undefined;
    let timer: ReturnType<typeof setInterval> | undefined;

    const save = ({ coords, timestamp }: Pick<Location.LocationObject, 'timestamp'> & { coords: Pick<Location.LocationObjectCoords, 'latitude' | 'longitude' | 'accuracy'> }) => {
      if (stopped) return;
      const next = { latitude: coords.latitude, longitude: coords.longitude, accuracyMetres: coords.accuracy, recordedAt: new Date(timestamp) };
      setLocation(next);
      send(next);
      setStatus('on');
    };
    const fail = () => {
      if (!stopped) setStatus('failed');
    };

    const start = async () => {
      if (embedded) return save({ coords: { latitude: 6.5774, longitude: 3.3212, accuracy: 20 }, timestamp: Date.now() });
      const permission = await Location.getForegroundPermissionsAsync();
      if (stopped) return;
      if (!permission.granted) {
        const blocked = permission.status === 'denied' && (Platform.OS === 'web' || !permission.canAskAgain);
        return setStatus(blocked ? 'blocked' : 'ask');
      }
      setStatus('finding');
      const accuracy = Location.Accuracy.Balanced;
      watching = await Location.watchPositionAsync({ accuracy, distanceInterval: METRES, timeInterval: EVERY }, save, fail);
      if (stopped) return watching.remove();
      timer = setInterval(() => Location.getCurrentPositionAsync({ accuracy }).then(save, () => {}), WHEN_STILL);
    };
    start().catch(fail);

    return () => {
      stopped = true;
      watching?.remove();
      clearInterval(timer);
    };
  }, [wanted, open, attempt, send]);

  /** Asks for permission, or opens the phone's settings when it can't be asked for again. */
  const turnOn = async () => {
    if (embedded) return;
    try {
      const { granted, canAskAgain } = await Location.getForegroundPermissionsAsync();
      if (!granted && canAskAgain) await Location.requestForegroundPermissionsAsync();
      else if (!granted && Platform.OS !== 'web') await Linking.openSettings();
    } catch {
      // The next try below reports what is wrong.
    }
    setAttempt((n) => n + 1);
  };

  return { status: wanted ? status : 'off', location: wanted ? location : null, turnOn } as const;
}
