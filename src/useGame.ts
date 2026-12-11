import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { AppState } from 'react-native';
import {
  AD_COOLDOWN_MS,
  GameState,
  MAX_OFFLINE_SECONDS,
  MIN_OFFLINE_SECONDS,
  ZONES,
  ZoneId,
  adCoinsReward,
  baseIncome,
  createInitialState,
  isZoneUnlocked,
  ownedCount,
  parcelPrice,
  reducer,
  sanitize,
} from './game';

const SAVE_KEY = 'mes-terres.save.v1';
const TICK_MS = 100;
const SAVE_EVERY_MS = 5000;

export type AdKind = 'coins' | 'boost' | 'offline';
export type BuyResult = 'ok' | 'too-expensive' | 'unavailable';

export interface OfflineReport {
  earned: number;
  seconds: number;
}

export function useGame() {
  const [state, dispatch] = useReducer(reducer, undefined, () => createInitialState(Date.now()));
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [offline, setOffline] = useState<OfflineReport | null>(null);
  const [currentAd, setCurrentAd] = useState<AdKind | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const lastTickRef = useRef(Date.now());

  const save = useCallback(() => {
    AsyncStorage.setItem(SAVE_KEY, JSON.stringify(stateRef.current)).catch(() => {});
  }, []);

  // Chargement de la sauvegarde.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(SAVE_KEY)
      .then((raw) => {
        if (cancelled) return;
        const t = Date.now();
        if (raw) {
          const saved = sanitize(JSON.parse(raw), t);
          dispatch({ type: 'load', state: saved });
          stateRef.current = saved;
          // Le premier « tick » verra tout le temps écoulé depuis la dernière visite.
          lastTickRef.current = saved.lastSeen;
        } else {
          lastTickRef.current = t;
        }
      })
      .catch(() => {
        lastTickRef.current = Date.now();
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Boucle de jeu : revenus en continu, gains hors ligne après une absence.
  useEffect(() => {
    if (!loaded) return;
    const id = setInterval(() => {
      const t = Date.now();
      const dt = (t - lastTickRef.current) / 1000;
      lastTickRef.current = t;
      setNow(t);
      if (dt <= 0) return;
      if (dt >= MIN_OFFLINE_SECONDS) {
        const seconds = Math.min(dt, MAX_OFFLINE_SECONDS);
        const earned = baseIncome(stateRef.current) * seconds;
        dispatch({ type: 'tick', dt: 0, now: t });
        if (earned > 0) {
          dispatch({ type: 'earn', amount: earned });
          setOffline({ earned, seconds });
        }
      } else {
        dispatch({ type: 'tick', dt, now: t });
      }
    }, TICK_MS);
    return () => clearInterval(id);
  }, [loaded]);

  // Sauvegarde régulière, et dès que l'appli passe en arrière-plan.
  useEffect(() => {
    if (!loaded) return;
    const id = setInterval(save, SAVE_EVERY_MS);
    const sub = AppState.addEventListener('change', (next) => {
      if (next !== 'active') save();
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [loaded, save]);

  const buy = useCallback((zoneId: ZoneId, index: number): BuyResult => {
    const s = stateRef.current;
    const zoneIndex = ZONES.findIndex((z) => z.id === zoneId);
    const zone = ZONES[zoneIndex];
    if (!zone || !isZoneUnlocked(s, zoneIndex) || s.owned[zoneId][index]) return 'unavailable';
    if (s.money < parcelPrice(zone, ownedCount(s, zoneId))) return 'too-expensive';
    dispatch({ type: 'buy', zoneId, index });
    return 'ok';
  }, []);

  const openAd = useCallback((kind: AdKind) => setCurrentAd(kind), []);
  const closeAd = useCallback(() => setCurrentAd(null), []);

  /** Appelé quand la pub (simulée) est allée jusqu'au bout. */
  const rewardAd = useCallback(() => {
    const kind = currentAd;
    setCurrentAd(null);
    const t = Date.now();
    if (kind === 'coins') {
      dispatch({ type: 'earn', amount: adCoinsReward(stateRef.current) });
      dispatch({ type: 'cooldown', kind: 'coins', until: t + AD_COOLDOWN_MS });
    } else if (kind === 'boost') {
      dispatch({ type: 'boost', now: t });
      dispatch({ type: 'cooldown', kind: 'boost', until: t + AD_COOLDOWN_MS });
    } else if (kind === 'offline' && offline) {
      dispatch({ type: 'earn', amount: offline.earned });
      setOffline(null);
    }
  }, [currentAd, offline]);

  const dismissOffline = useCallback(() => setOffline(null), []);

  const reset = useCallback(() => {
    const t = Date.now();
    const fresh = createInitialState(t);
    dispatch({ type: 'reset', now: t });
    stateRef.current = fresh;
    lastTickRef.current = t;
    setOffline(null);
    AsyncStorage.setItem(SAVE_KEY, JSON.stringify(fresh)).catch(() => {});
  }, []);

  return { state, loaded, now, offline, currentAd, buy, openAd, closeAd, rewardAd, dismissOffline, reset };
}
