'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './BathTimer.module.css';

export function BathTimer({min}:{min:number}) {
  const [duration, setDuration] = useState(min * 60);
  const [seconds, setSeconds] = useState(duration);
  const [end, setEnd] = useState<number | null>(null);
  const context = useRef<AudioContext | null>(null);
  useEffect(() => () => { void context.current?.close(); }, []);
  useEffect(() => {
    if (!end) return;
    const update = () => {
      const remaining = Math.max(0, Math.ceil((end - Date.now())/1000));
      setSeconds(remaining);
      if (remaining === 0) {
        clearInterval(interval);
        setEnd(null);
        const audio = context.current;
        if (audio?.state === 'running') {
          const tone = audio.createOscillator(), gain = audio.createGain();
          tone.frequency.value = 660;
          gain.gain.setValueAtTime(.08,audio.currentTime);
          gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.7);
          tone.connect(gain).connect(audio.destination);
          tone.start(); tone.stop(audio.currentTime+.75);
        }
      }
    };
    const interval = window.setInterval(update, 200);
    return () => clearInterval(interval);
  }, [end]);
  function reset(value:number) {
    setEnd(null); setDuration(value); setSeconds(value);
  }
  function toggle() {
    if(end) { setEnd(null); return; }
    try {
      context.current ??= new AudioContext();
      void context.current.resume().catch(()=>{});
    } catch { /* The visual countdown works without sound. */ }
    setSeconds(seconds || duration);
    setEnd(Date.now()+(seconds || duration)*1000);
  }
  return <div className={styles.timer}>
    <h3>Таймер для купания</h3>
    <p>Запустите после вспенивания. Оставьте страницу открытой.</p>
    <div>{[min,min+1].map(n=><button type="button" key={n} disabled={!!end} aria-pressed={duration === n*60} onClick={()=>reset(n*60)}>{n} мин</button>)}</div>
    <span role="timer">{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</span>
    <strong role="status">{!seconds && 'Пора тщательно смыть шампунь тёплой водой.'}</strong>
    <div><button type="button" onClick={toggle}>{end?'Пауза':seconds===0?'Ещё раз':seconds===duration?'Запустить':'Продолжить'}</button>
    <button type="button" onClick={()=>reset(duration)}>Сбросить</button></div>
  </div>;
}
