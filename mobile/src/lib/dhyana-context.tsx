// App-wide meditation player. A single hidden <Video> (ExoPlayer on
// Android, AVPlayer on iOS) plays the selected loop with repeat on, so the
// chant keeps going while the user moves around the app or locks the
// screen. Includes a sleep timer and a japa (mala) counter.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Video from 'react-native-video';

import { getTrack, type DhyanaTrack } from '@/data/dhyana';

type DhyanaState = {
  track: DhyanaTrack | null;
  playing: boolean;
  /** epoch ms when the sleep timer stops playback, or null */
  stopAt: number | null;
  japa: number;
  play: (id: string) => void;
  toggle: () => void;
  stop: () => void;
  setSleepMinutes: (min: number | null) => void;
  countJapa: () => void;
  resetJapa: () => void;
};

const Ctx = createContext<DhyanaState | null>(null);

export function DhyanaProvider({ children }: { children: ReactNode }) {
  const [track, setTrack] = useState<DhyanaTrack | null>(null);
  const [playing, setPlaying] = useState(false);
  const [stopAt, setStopAt] = useState<number | null>(null);
  const [japa, setJapa] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentId = useRef<string | null>(null);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const play = useCallback((id: string) => {
    const t = getTrack(id);
    if (!t) return;
    if (currentId.current !== id) setJapa(0);
    currentId.current = id;
    setTrack(t);
    setPlaying(true);
  }, []);

  const toggle = useCallback(() => setPlaying((p) => !p), []);
  const stop = useCallback(() => {
    setPlaying(false);
    setTrack(null);
    setStopAt(null);
    clearTimer();
    currentId.current = null;
  }, []);

  const setSleepMinutes = useCallback((min: number | null) => {
    clearTimer();
    if (!min) {
      setStopAt(null);
      return;
    }
    const at = Date.now() + min * 60000;
    setStopAt(at);
    timer.current = setTimeout(() => {
      setPlaying(false);
      setStopAt(null);
    }, min * 60000);
  }, []);

  useEffect(() => clearTimer, []);

  const value = useMemo<DhyanaState>(
    () => ({
      track,
      playing,
      stopAt,
      japa,
      play,
      toggle,
      stop,
      setSleepMinutes,
      countJapa: () => setJapa((n) => n + 1),
      resetJapa: () => setJapa(0),
    }),
    [track, playing, stopAt, japa, play, toggle, stop, setSleepMinutes],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      {track ? (
        <View style={styles.hidden} pointerEvents="none">
          <Video
            source={track.source as never}
            paused={!playing}
            repeat
            playInBackground
            playWhenInactive
            ignoreSilentSwitch="ignore"
            mixWithOthers="duck"
            style={styles.hidden}
            onError={(e) => console.warn('[dhyana] playback error', e)}
          />
        </View>
      ) : null}
    </Ctx.Provider>
  );
}

export function useDhyana() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useDhyana must be used within DhyanaProvider');
  return ctx;
}

const styles = StyleSheet.create({
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0, left: -10, top: -10 },
});
