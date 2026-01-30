
/**
 * Synthesizes a premium, soothing "Volt" chime using the Web Audio API.
 * Uses a soft E-major harmonic structure with sine waves and smooth envelopes.
 */
export const playStartupSound = () => {
  try {
    const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    
    const audioCtx = new AudioContextClass();
    const now = audioCtx.currentTime;

    const playNote = (freq: number, startTime: number, duration: number, volume: number) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      // Smooth amplitude envelope: attack, sustain, release
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    // A minimal, ethereal chime (E major harmony)
    // Foundation, Fifth, and Octave for a stable, positive feel
    playNote(329.63, now, 2.5, 0.04);       // E4
    playNote(493.88, now + 0.08, 2.2, 0.03); // B4
    playNote(659.25, now + 0.16, 1.8, 0.02); // E5
  } catch (e) {
    // Silent fail if audio context is blocked or unsupported
    console.debug("Audio startup chime could not play:", e);
  }
};
