// Scoreggia sintetizzata al volo con la Web Audio API: zero file audio, ogni pressione è diversa.
let ctx;
let noiseBuffer;

function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function getNoise(c) {
  if (!noiseBuffer) {
    noiseBuffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
}

export function playFart() {
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime;
  const dur = 0.35 + Math.random() * 1.1; // da "pfrt" a ventosa epica
  const base = 70 + Math.random() * 80;

  // inviluppo generale + filtro che si chiude man mano
  const out = c.createGain();
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(0.9, t + 0.03);
  out.gain.setValueAtTime(0.9, t + dur * 0.7);
  out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(950, t);
  lp.frequency.exponentialRampToValueAtTime(260, t + dur);
  out.connect(lp).connect(c.destination);

  // corpo: sega che scende di tono, con vibrazione di frequenza e volume (la "scoreggiosità")
  const osc = c.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(base * 1.6, t);
  osc.frequency.exponentialRampToValueAtTime(base * 0.5, t + dur);
  const body = c.createGain();
  body.gain.value = 0.6;
  const lfo = c.createOscillator();
  lfo.frequency.value = 18 + Math.random() * 22;
  const lfoPitch = c.createGain();
  lfoPitch.gain.value = base * 0.35;
  const lfoVol = c.createGain();
  lfoVol.gain.value = 0.4;
  lfo.connect(lfoPitch).connect(osc.frequency);
  lfo.connect(lfoVol).connect(body.gain);
  osc.connect(body).connect(out);

  // vento: rumore filtrato
  const wind = c.createBufferSource();
  wind.buffer = getNoise(c);
  wind.loop = true;
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 500 + Math.random() * 600;
  band.Q.value = 0.7;
  const windGain = c.createGain();
  windGain.gain.value = 0.35;
  wind.connect(band).connect(windGain).connect(out);

  [osc, lfo, wind].forEach((n) => {
    n.start(t);
    n.stop(t + dur + 0.05);
  });
}
