import { useCallback, useEffect, useRef, useState } from "react";
import { playFart } from "./fart.js";

const STORAGE_KEY = "dani-scoregge-trento";

const RANKS = [
  [0, "Dani è ancora a stomaco vuoto"],
  [1, "Il primo squillo di tromba"],
  [5, "Riscaldamento muscolare"],
  [10, "Trento comincia a sentire qualcosa"],
  [20, "Allerta della Protezione Civile"],
  [35, "Turbina ufficiale del Brenta"],
  [50, "Ha spostato una nuvola sopra le Dolomiti"],
  [75, "Il vento di Dani è ora DOC"],
  [100, "Patrimonio UNESCO dell'umanità"],
];

function rankIndex(n) {
  let i = 0;
  RANKS.forEach(([min], idx) => {
    if (n >= min) i = idx;
  });
  return i;
}

function loadCount() {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    return 0;
  }
}

export default function App() {
  const [count, setCount] = useState(loadCount);
  const [puffs, setPuffs] = useState([]);
  const [kick, setKick] = useState(0);
  const idRef = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(count));
    } catch {
      /* modalità privata: pazienza */
    }
    document.title = `Dani: ${count} 💨`;
  }, [count]);

  const press = useCallback((e) => {
    e.preventDefault();
    playFart();
    navigator.vibrate?.([40, 30, 90]);
    setCount((c) => c + 1);
    setKick((k) => k + 1);
    const id = ++idRef.current;
    setPuffs((p) => [
      ...p.slice(-7),
      { id, x: Math.random() * 140 - 70, size: 70 + Math.random() * 70, drift: Math.random() * 120 - 60 },
    ]);
  }, []);

  const removePuff = (id) => setPuffs((p) => p.filter((x) => x.id !== id));

  const reset = () => {
    if (window.confirm("Azzerare il contatore di Dani? Le prove vanno perse.")) setCount(0);
  };

  const idx = rankIndex(count);
  const next = RANKS[idx + 1];
  const prevMin = RANKS[idx][0];
  const progress = next ? ((count - prevMin) / (next[0] - prevMin)) * 100 : 100;
  const intense = count >= 20;

  return (
    <main className={`app ${intense ? "intense" : ""}`}>
      <svg className="mountains" viewBox="0 0 400 160" preserveAspectRatio="none" aria-hidden="true">
        <polygon points="0,160 0,90 50,40 80,70 130,10 190,80 240,35 300,85 350,50 400,90 400,160" fill="#c9768a" opacity=".55" />
        <polygon points="0,160 0,120 70,70 110,100 170,55 230,110 290,75 340,105 400,80 400,160" fill="#3a2650" />
      </svg>

      <header>
        <h1>Il Contascoregge di Dani</h1>
        <p className="sub">Weekend a Trento, cronaca in diretta</p>
      </header>

      <section className="score" aria-live="polite">
        <div className="num" key={count}>{count}</div>
        <div className="unit">{count === 1 ? "scoreggia nel weekend" : "scoregge nel weekend"}</div>
        <div className="rank">{RANKS[idx][1]}</div>
        <div className="bar" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="hint">
          {next ? `Ancora ${next[0] - count} per: ${next[1]}` : "Livello massimo. Dani ha vinto la vita."}
        </div>
      </section>

      <div className="stage">
        {puffs.map((p) => (
          <span
            key={p.id}
            className="puff"
            style={{ "--x": `${p.x}px`, "--s": `${p.size}px`, "--d": `${p.drift}px` }}
            onAnimationEnd={() => removePuff(p.id)}
          />
        ))}
        <button
          className="butt"
          aria-label="Premi per far scoreggiare Dani"
          onPointerDown={press}
          onClick={(e) => e.detail === 0 && press(e)}
        >
          <svg key={kick} className={kick ? "boing" : ""} viewBox="0 0 200 190" aria-hidden="true">
            <ellipse cx="72" cy="100" rx="68" ry="78" fill="#ffb8a8" stroke="#8c3b4f" strokeWidth="5" />
            <ellipse cx="128" cy="100" rx="68" ry="78" fill="#ffb8a8" stroke="#8c3b4f" strokeWidth="5" />
            <path d="M100 30 C92 70 108 110 100 172" fill="none" stroke="#8c3b4f" strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="50" cy="70" rx="13" ry="22" fill="#fff" opacity=".45" transform="rotate(20 50 70)" />
            <ellipse cx="150" cy="70" rx="13" ry="22" fill="#fff" opacity=".45" transform="rotate(-20 150 70)" />
            <circle cx="42" cy="125" r="14" fill="#ff7f94" opacity=".6" />
            <circle cx="158" cy="125" r="14" fill="#ff7f94" opacity=".6" />
          </svg>
        </button>
      </div>

      <footer>
        <p className="tap">Tocca il sedere</p>
        <button className="reset" onClick={reset}>azzera</button>
      </footer>
    </main>
  );
}
