"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import CartoonScene from "./CartoonScene";

// Dynamically import Tone so SSR doesn't attempt to load WebAudio
const Tone = dynamic(async () => {
  const mod = await import("tone");
  return (mod as any).Tone || (mod as any);
}, { ssr: false });

// 30-second arrangement (approx). Each line has a start time in seconds and per-word timing for karaoke highlighting
const LYRICS: Array<{ t: number; words: string[] }> = [
  { t: 0.0, words: ["Turn", "the", "tap", "and", "wet", "your", "hands"] },
  { t: 3.0, words: ["Bubbly", "soap", "meets", "fingers", "and", "palms"] },
  { t: 6.0, words: ["Scrub", "the", "tops", "and", "between", "each", "thumb"] },
  { t: 9.0, words: ["Round", "and", "round", "?til", "germs", "are", "gone"] },
  { t: 12.0, words: ["Rinse", "them", "clean", "watch", "bubbles", "play"] },
  { t: 15.0, words: ["Happy", "hands", "keep", "germs", "away"] },
  { t: 18.0, words: ["Sing", "this", "song", "each", "time", "you", "wash"] },
  { t: 21.0, words: ["Healthy", "habits", "win", "?", "hip", "hip", "hooray!"] },
  { t: 24.0, words: ["Rinse", "and", "dry", "you're", "ready", "to", "play"] },
  { t: 27.0, words: ["Wash", "the", "germs", "a-", "way", "to-", "day!"] }
];

const DURATION = 30;

export default function SingAlong(){
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [activeWord, setActiveWord] = useState<number | null>(null);
  const transportStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  // Build a tiny melody using Tone.js when available
  const scheduleSong = useCallback(async () => {
    const tone = await (Tone as unknown as Promise<any>);
    const ToneNS = tone;

    await ToneNS.start();

    // Reset Transport
    ToneNS.Transport.stop();
    ToneNS.Transport.cancel(0);

    // Simple instruments
    const synth = new ToneNS.Synth({ oscillator: { type: "triangle" } }).toDestination();
    const bell = new ToneNS.MembraneSynth().toDestination();
    const bass = new ToneNS.Synth({ oscillator: { type: "sine" } }).toDestination();

    // Tempo so the song fits ~30s
    ToneNS.Transport.bpm.value = 96;

    // Chord-like bass hits
    const bassNotes = ["C3","G2","A2","F2","C3","G2","A2","G2"]; // 8 bars
    bassNotes.forEach((note: string, i: number) => {
      ToneNS.Transport.schedule((time: number) => {
        bass.triggerAttackRelease(note, "8n", time);
      }, `+${i*2}`); // every 2s-ish
    });

    // Melody notes across 30s window
    const melody: Array<[number,string]> = [
      [0.0, "E4"],[0.5, "G4"],[1.0, "A4"],[1.5, "G4"],
      [3.0, "E4"],[3.5, "G4"],[4.0, "A4"],[4.5, "C5"],
      [6.0, "A4"],[6.5, "G4"],[7.0, "E4"],[7.5, "D4"],
      [9.0, "E4"],[9.5, "G4"],[10.0,"A4"],[10.5,"G4"],
      [12.0,"F4"],[12.5,"E4"],[13.0,"C4"],[13.5,"E4"],
      [15.0,"A4"],[15.5,"C5"],[16.0,"E5"],[16.5,"C5"],
      [18.0,"G4"],[18.5,"A4"],[19.0,"G4"],[19.5,"E4"],
      [21.0,"F4"],[21.5,"E4"],[22.0,"D4"],[22.5,"C4"],
      [24.0,"E4"],[24.5,"G4"],[25.0,"A4"],[25.5,"G4"],
      [27.0,"C5"],[27.5,"A4"],[28.0,"G4"],[28.5,"E4"],
    ];

    melody.forEach(([t, n]) => {
      ToneNS.Transport.schedule((time: number) => {
        synth.triggerAttackRelease(n, "8n", time);
      }, `+${t}`);
    });

    // Little bell on each line start
    LYRICS.forEach((line) => {
      ToneNS.Transport.schedule((time: number) => {
        bell.triggerAttackRelease("C5", "16n", time);
      }, `+${line.t}`);
    });

    // Karaoke highlighting schedule
    LYRICS.forEach((line, lineIdx) => {
      const perWord = 2.8 / Math.max(1, line.words.length); // ~2.8s per line
      ToneNS.Transport.schedule((time: number) => {
        setActiveLine(lineIdx);
        setActiveWord(null);
      }, `+${line.t}`);
      for (let wi = 0; wi < line.words.length; wi++) {
        const wt = line.t + wi * perWord;
        ToneNS.Transport.schedule(() => setActiveWord(wi), `+${wt}`);
      }
    });

    // Stop at DURATION
    ToneNS.Transport.scheduleOnce(() => {
      setIsPlaying(false);
      setActiveLine(null);
      setActiveWord(null);
      setProgress(1);
      transportStartRef.current = null;
    }, `+${DURATION}`);

    ToneNS.Transport.start();
    transportStartRef.current = performance.now();

    const tick = () => {
      if (!transportStartRef.current) return;
      const elapsed = (performance.now() - transportStartRef.current) / 1000;
      setProgress(Math.min(1, elapsed / DURATION));
      if (elapsed <= DURATION && isPlaying) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [isPlaying]);

  const start = useCallback(async () => {
    if (isPlaying) return;
    setIsPlaying(true);
    await scheduleSong();
  }, [isPlaying, scheduleSong]);

  const stop = useCallback(async () => {
    const tone = await (Tone as unknown as Promise<any>);
    tone.Transport.stop();
    tone.Transport.cancel(0);
    setIsPlaying(false);
    setActiveLine(null);
    setActiveWord(null);
    setProgress(0);
    transportStartRef.current = null;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const tone = await (Tone as unknown as Promise<any>);
        // Create a silent destination so some browsers unlock audio context on first interaction
        setIsReady(!!tone);
      } catch (e) {
        setIsReady(false);
      }
    })();
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, []);

  return (
    <section className="card">
      <div className="stage">
        <div className="scene">
          <CartoonScene playing={isPlaying} progress={progress} activeLine={activeLine ?? -1} />
        </div>
        <aside className="lyrics">
          {LYRICS.map((line, li) => (
            <p key={li} className={"lyricLine" + (activeLine === li ? " active" : "") }>
              {line.words.map((w, wi) => (
                <span key={wi} className={"lyricWord" + (activeLine === li && activeWord === wi ? " on" : "") }>
                  {w}{" "}
                </span>
              ))}
            </p>
          ))}
          <p className="lyricLine" style={{opacity:0.75}}>
            00:00:00 <span className="badge">Wash The Germs Away</span>
          </p>
        </aside>
      </div>
      <div className="controls">
        <button className="button" onClick={start} disabled={!isReady || isPlaying}>Play 30s</button>
        <button className="button secondary" onClick={stop} disabled={!isPlaying}>Stop</button>
        <div className="progress" aria-label="progress">
          <span style={{ width: `${Math.round(progress*100)}%` }} />
        </div>
      </div>
    </section>
  );
}
