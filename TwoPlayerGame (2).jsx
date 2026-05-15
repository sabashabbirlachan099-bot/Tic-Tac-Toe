import { useState, useEffect, useCallback, useRef } from "react";

// ─── Audio Engine ──────────────────────────────────────────────────────────────
function useSound() {
  const ctx = useRef(null);
  const getCtx = () => {
    if (!ctx.current) ctx.current = new (window.AudioContext || window.webkitAudioContext)();
    return ctx.current;
  };
  const play = useCallback((type) => {
    try {
      const ac = getCtx();
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.connect(g); g.connect(ac.destination);
      const now = ac.currentTime;
      if (type === "move") {
        o.frequency.setValueAtTime(440, now);
        o.frequency.exponentialRampToValueAtTime(660, now + 0.08);
        g.gain.setValueAtTime(0.15, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        o.start(now); o.stop(now + 0.12);
      } else if (type === "win") {
        o.frequency.setValueAtTime(523, now);
        o.frequency.setValueAtTime(659, now + 0.1);
        o.frequency.setValueAtTime(784, now + 0.2);
        o.frequency.setValueAtTime(1047, now + 0.3);
        g.gain.setValueAtTime(0.2, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        o.start(now); o.stop(now + 0.6);
      } else if (type === "draw") {
        o.frequency.setValueAtTime(330, now);
        o.frequency.exponentialRampToValueAtTime(220, now + 0.3);
        g.gain.setValueAtTime(0.15, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        o.start(now); o.stop(now + 0.4);
      }
    } catch (_) {}
  }, []);
  return play;
}

// ─── Game Logic ────────────────────────────────────────────────────────────────
const WINS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

function checkWinner(board) {
  for (const [a,b,c] of WINS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c])
      return { winner: board[a], line: [a,b,c] };
  }
  if (board.every(Boolean)) return { winner: "draw", line: [] };
  return null;
}

// ─── Components ───────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #080c14;
    --surface: #0d1320;
    --surface2: #111827;
    --cyan: #00f5ff;
    --pink: #ff2d78;
    --amber: #ffb800;
    --green: #00ff88;
    --text: #e8edf5;
    --muted: #4a5568;
    --border: rgba(0,245,255,0.15);
    --glow-c: 0 0 20px rgba(0,245,255,0.4);
    --glow-p: 0 0 20px rgba(255,45,120,0.4);
  }

  html, body, #root { height: 100%; }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: 'Rajdhani', sans-serif;
    font-size: 16px;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  .app {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 1.5rem 1rem;
    background: radial-gradient(ellipse at 20% 10%, rgba(0,245,255,0.05) 0%, transparent 50%),
                radial-gradient(ellipse at 80% 90%, rgba(255,45,120,0.05) 0%, transparent 50%),
                var(--bg);
    position: relative;
  }

  .screen { width: 100%; max-width: 420px; }

  /* ── Start Screen ── */
  .start-screen { display: flex; flex-direction: column; align-items: center; gap: 2rem; }

  .logo {
    font-family: 'Orbitron', monospace;
    font-weight: 900;
    font-size: 2.8rem;
    letter-spacing: 0.05em;
    text-align: center;
    line-height: 1;
    background: linear-gradient(135deg, var(--cyan) 0%, var(--pink) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    filter: drop-shadow(0 0 30px rgba(0,245,255,0.3));
    animation: pulse-logo 3s ease-in-out infinite;
  }

  @keyframes pulse-logo {
    0%, 100% { filter: drop-shadow(0 0 20px rgba(0,245,255,0.3)); }
    50% { filter: drop-shadow(0 0 40px rgba(0,245,255,0.6)); }
  }

  .tagline {
    font-size: 0.9rem;
    color: var(--muted);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    font-weight: 300;
    margin-top: -1.2rem;
  }

  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 1.5rem;
    width: 100%;
    backdrop-filter: blur(10px);
  }

  .card-title {
    font-family: 'Orbitron', monospace;
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    color: var(--cyan);
    text-transform: uppercase;
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .card-title::after {
    content: '';
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, var(--border), transparent);
  }

  .player-input-group { display: flex; flex-direction: column; gap: 1rem; }

  .player-field { position: relative; }

  .player-label {
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    margin-bottom: 0.4rem;
    display: block;
  }

  .p1-label { color: var(--cyan); }
  .p2-label { color: var(--pink); }

  .player-input {
    width: 100%;
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 0.75rem 1rem;
    color: var(--text);
    font-family: 'Rajdhani', sans-serif;
    font-size: 1rem;
    font-weight: 600;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  .player-input.p1:focus { border-color: var(--cyan); box-shadow: var(--glow-c); }
  .player-input.p2:focus { border-color: var(--pink); box-shadow: var(--glow-p); }

  .btn {
    width: 100%;
    padding: 1rem;
    border: none;
    border-radius: 12px;
    font-family: 'Orbitron', monospace;
    font-size: 0.85rem;
    font-weight: 700;
    letter-spacing: 0.1em;
    cursor: pointer;
    transition: transform 0.15s, box-shadow 0.2s, opacity 0.2s;
    position: relative;
    overflow: hidden;
  }

  .btn:active { transform: scale(0.97); }
  .btn:disabled { opacity: 0.4; cursor: not-allowed; }

  .btn-primary {
    background: linear-gradient(135deg, var(--cyan), #0099cc);
    color: #000;
    box-shadow: 0 4px 20px rgba(0,245,255,0.3);
  }
  .btn-primary:not(:disabled):hover { box-shadow: 0 4px 35px rgba(0,245,255,0.55); transform: translateY(-1px); }

  .btn-secondary {
    background: transparent;
    border: 1px solid var(--border);
    color: var(--text);
  }
  .btn-secondary:hover { background: rgba(255,255,255,0.05); }

  .btn-danger {
    background: linear-gradient(135deg, var(--pink), #cc0044);
    color: #fff;
    box-shadow: 0 4px 20px rgba(255,45,120,0.3);
  }

  /* ── Scoreboard ── */
  .scoreboard {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 0.75rem;
    align-items: center;
    width: 100%;
  }

  .score-card {
    background: var(--surface);
    border-radius: 12px;
    padding: 0.9rem 0.75rem;
    text-align: center;
    border: 1px solid transparent;
    transition: border-color 0.3s, box-shadow 0.3s;
  }

  .score-card.active-p1 { border-color: var(--cyan); box-shadow: var(--glow-c); }
  .score-card.active-p2 { border-color: var(--pink); box-shadow: var(--glow-p); }

  .score-name {
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin-bottom: 0.3rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .score-name.p1 { color: var(--cyan); }
  .score-name.p2 { color: var(--pink); }

  .score-number {
    font-family: 'Orbitron', monospace;
    font-size: 2rem;
    font-weight: 900;
    line-height: 1;
  }

  .score-symbol {
    font-size: 0.65rem;
    color: var(--muted);
    margin-top: 0.2rem;
    font-weight: 600;
    letter-spacing: 0.1em;
  }

  .vs-badge {
    font-family: 'Orbitron', monospace;
    font-size: 0.8rem;
    color: var(--muted);
    font-weight: 700;
  }

  /* ── Turn Indicator ── */
  .turn-indicator {
    text-align: center;
    padding: 0.6rem 1.25rem;
    border-radius: 50px;
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    transition: all 0.3s;
    border: 1px solid transparent;
  }

  .turn-p1 {
    background: rgba(0,245,255,0.08);
    border-color: rgba(0,245,255,0.3);
    color: var(--cyan);
  }

  .turn-p2 {
    background: rgba(255,45,120,0.08);
    border-color: rgba(255,45,120,0.3);
    color: var(--pink);
  }

  /* ── Board ── */
  .board {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    width: 100%;
    aspect-ratio: 1;
  }

  .cell {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-family: 'Orbitron', monospace;
    font-size: 2.2rem;
    font-weight: 900;
    transition: background 0.15s, transform 0.15s, box-shadow 0.2s;
    position: relative;
    overflow: hidden;
    aspect-ratio: 1;
  }

  .cell:active:not(.taken) { transform: scale(0.94); }
  .cell:hover:not(.taken) { background: rgba(255,255,255,0.04); }

  .cell.taken { cursor: default; }

  .cell.x-cell { color: var(--cyan); }
  .cell.o-cell { color: var(--pink); }

  .cell.win-cell.x-cell {
    background: rgba(0,245,255,0.12);
    border-color: var(--cyan);
    box-shadow: var(--glow-c), inset 0 0 20px rgba(0,245,255,0.1);
    animation: win-pulse-c 0.8s ease-out;
  }

  .cell.win-cell.o-cell {
    background: rgba(255,45,120,0.12);
    border-color: var(--pink);
    box-shadow: var(--glow-p), inset 0 0 20px rgba(255,45,120,0.1);
    animation: win-pulse-p 0.8s ease-out;
  }

  @keyframes win-pulse-c {
    0% { transform: scale(1); }
    40% { transform: scale(1.08); box-shadow: 0 0 40px rgba(0,245,255,0.7); }
    100% { transform: scale(1); }
  }

  @keyframes win-pulse-p {
    0% { transform: scale(1); }
    40% { transform: scale(1.08); box-shadow: 0 0 40px rgba(255,45,120,0.7); }
    100% { transform: scale(1); }
  }

  .cell-enter {
    animation: cell-pop 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  @keyframes cell-pop {
    0% { transform: scale(0); opacity: 0; }
    100% { transform: scale(1); opacity: 1; }
  }

  /* ── Result Screen ── */
  .result-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
    text-align: center;
  }

  .result-icon {
    font-size: 4rem;
    animation: bounce-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  @keyframes bounce-in {
    0% { transform: scale(0) rotate(-20deg); opacity: 0; }
    100% { transform: scale(1) rotate(0); opacity: 1; }
  }

  .result-title {
    font-family: 'Orbitron', monospace;
    font-size: 1.8rem;
    font-weight: 900;
    line-height: 1.2;
    animation: slide-up 0.4s ease-out 0.15s both;
  }

  .result-title.win-cyan { color: var(--cyan); text-shadow: 0 0 30px rgba(0,245,255,0.5); }
  .result-title.win-pink { color: var(--pink); text-shadow: 0 0 30px rgba(255,45,120,0.5); }
  .result-title.draw { color: var(--amber); text-shadow: 0 0 30px rgba(255,184,0,0.4); }

  .result-sub {
    color: var(--muted);
    font-size: 0.9rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    animation: slide-up 0.4s ease-out 0.25s both;
  }

  @keyframes slide-up {
    from { transform: translateY(16px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }

  .result-actions {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: 100%;
    animation: slide-up 0.4s ease-out 0.35s both;
  }

  /* ── Confetti ── */
  .confetti-container {
    position: fixed;
    top: 0; left: 0; right: 0;
    height: 100dvh;
    pointer-events: none;
    overflow: hidden;
    z-index: 0;
  }

  .confetti-piece {
    position: absolute;
    width: 8px;
    height: 8px;
    border-radius: 2px;
    animation: confetti-fall linear forwards;
  }

  @keyframes confetti-fall {
    0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
    100% { transform: translateY(110dvh) rotate(720deg); opacity: 0; }
  }

  /* ── Game layout ── */
  .game-layout {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    align-items: center;
    width: 100%;
  }

  /* ── Screen transitions ── */
  .screen-enter {
    animation: screen-in 0.35s cubic-bezier(0.22, 1, 0.36, 1);
  }

  @keyframes screen-in {
    from { opacity: 0; transform: translateY(24px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  .draws-row {
    text-align: center;
    font-size: 0.75rem;
    color: var(--muted);
    letter-spacing: 0.1em;
  }

  .draws-row span {
    color: var(--amber);
    font-family: 'Orbitron', monospace;
    font-weight: 700;
  }

  .grid-lines {
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0.03;
    background-image:
      linear-gradient(var(--cyan) 1px, transparent 1px),
      linear-gradient(90deg, var(--cyan) 1px, transparent 1px);
    background-size: 40px 40px;
  }
`;

const CONFETTI_COLORS = ["#00f5ff","#ff2d78","#ffb800","#00ff88","#a855f7"];

function Confetti() {
  const pieces = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 1.5,
    duration: 2 + Math.random() * 2,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    size: 6 + Math.random() * 8,
  }));

  return (
    <div className="confetti-container">
      {pieces.map(p => (
        <div key={p.id} className="confetti-piece" style={{
          left: `${p.left}%`,
          background: p.color,
          width: p.size,
          height: p.size,
          animationDuration: `${p.duration}s`,
          animationDelay: `${p.delay}s`,
        }} />
      ))}
    </div>
  );
}

// ─── Screens ──────────────────────────────────────────────────────────────────
function StartScreen({ onStart }) {
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");

  return (
    <div className="screen screen-enter">
      <div className="start-screen">
        <div>
          <div className="logo">TIC TAC<br/>TOE</div>
          <div className="tagline">2 Player · Same Device</div>
        </div>

        <div className="card">
          <div className="card-title">Player Setup</div>
          <div className="player-input-group">
            <div className="player-field">
              <label className="player-label p1-label">⊕ Player 1 — X</label>
              <input
                className="player-input p1"
                placeholder="Enter name..."
                value={p1}
                onChange={e => setP1(e.target.value)}
                maxLength={14}
              />
            </div>
            <div className="player-field">
              <label className="player-label p2-label">⊗ Player 2 — O</label>
              <input
                className="player-input p2"
                placeholder="Enter name..."
                value={p2}
                onChange={e => setP2(e.target.value)}
                maxLength={14}
              />
            </div>
          </div>
        </div>

        <button
          className="btn btn-primary"
          disabled={!p1.trim() || !p2.trim()}
          onClick={() => onStart(p1.trim(), p2.trim())}
        >
          START GAME
        </button>
      </div>
    </div>
  );
}

function GameScreen({ p1, p2, scores, draws, onResult, onMenu }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [turn, setTurn] = useState("X"); // X = p1, O = p2
  const [result, setResult] = useState(null);
  const [newCells, setNewCells] = useState([]);
  const play = useSound();

  const handleCell = (i) => {
    if (board[i] || result) return;
    play("move");
    const next = [...board];
    next[i] = turn;
    setBoard(next);
    setNewCells([i]);
    setTimeout(() => setNewCells([]), 300);

    const res = checkWinner(next);
    if (res) {
      setTimeout(() => {
        play(res.winner === "draw" ? "draw" : "win");
        setResult(res);
        onResult(res);
      }, 120);
    } else {
      setTurn(t => t === "X" ? "O" : "X");
    }
  };

  const winLine = result?.line || [];
  const isP1Turn = turn === "X";

  return (
    <div className="screen screen-enter">
      <div className="game-layout">

        {/* Scoreboard */}
        <div className="scoreboard">
          <div className={`score-card ${!result && isP1Turn ? "active-p1" : ""}`}>
            <div className="score-name p1">{p1}</div>
            <div className="score-number" style={{color:"var(--cyan)"}}>{scores.p1}</div>
            <div className="score-symbol">X</div>
          </div>
          <div className="vs-badge">VS</div>
          <div className={`score-card ${!result && !isP1Turn ? "active-p2" : ""}`}>
            <div className="score-name p2">{p2}</div>
            <div className="score-number" style={{color:"var(--pink)"}}>{scores.p2}</div>
            <div className="score-symbol">O</div>
          </div>
        </div>

        <div className="draws-row">Draws: <span>{draws}</span></div>

        {/* Turn */}
        {!result && (
          <div className={`turn-indicator ${isP1Turn ? "turn-p1" : "turn-p2"}`}>
            {isP1Turn ? `${p1}'s turn` : `${p2}'s turn`} — {turn}
          </div>
        )}

        {/* Board */}
        <div className="board">
          {board.map((val, i) => (
            <div
              key={i}
              className={[
                "cell",
                val ? "taken" : "",
                val === "X" ? "x-cell" : val === "O" ? "o-cell" : "",
                winLine.includes(i) ? `win-cell ${val === "X" ? "x-cell" : "o-cell"}` : "",
                newCells.includes(i) ? "cell-enter" : "",
              ].join(" ")}
              onClick={() => handleCell(i)}
            >
              {val}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{display:"flex", gap:"0.75rem", width:"100%"}}>
          <button className="btn btn-secondary" style={{flex:1}} onClick={onMenu}>
            MENU
          </button>
          <button className="btn btn-primary" style={{flex:2}} onClick={() => {
            setBoard(Array(9).fill(null));
            setTurn("X");
            setResult(null);
          }}>
            NEW ROUND
          </button>
        </div>

      </div>
    </div>
  );
}

function ResultScreen({ winner, p1, p2, scores, draws, onRematch, onMenu }) {
  const isDraw = winner === "draw";
  const isP1 = winner === "X";
  const winnerName = isP1 ? p1 : p2;

  return (
    <div className="screen screen-enter">
      {!isDraw && <Confetti />}
      <div className="result-screen" style={{position:"relative", zIndex:1}}>
        <div className="result-icon">
          {isDraw ? "🤝" : "🏆"}
        </div>

        <div className={`result-title ${isDraw ? "draw" : isP1 ? "win-cyan" : "win-pink"}`}>
          {isDraw ? "IT'S A DRAW!" : `${winnerName} WINS!`}
        </div>

        <div className="result-sub">
          {isDraw ? "Well played, both of you" : `Flawless victory`}
        </div>

        {/* Score summary */}
        <div className="card" style={{width:"100%"}}>
          <div className="card-title">Final Scores</div>
          <div className="scoreboard">
            <div className="score-card">
              <div className="score-name p1">{p1}</div>
              <div className="score-number" style={{color:"var(--cyan)"}}>{scores.p1}</div>
            </div>
            <div className="vs-badge">:</div>
            <div className="score-card">
              <div className="score-name p2">{p2}</div>
              <div className="score-number" style={{color:"var(--pink)"}}>{scores.p2}</div>
            </div>
          </div>
          <div className="draws-row" style={{marginTop:"0.75rem"}}>Draws: <span>{draws}</span></div>
        </div>

        <div className="result-actions">
          <button className="btn btn-primary" onClick={onRematch}>
            REMATCH
          </button>
          <button className="btn btn-secondary" onClick={onMenu}>
            CHANGE PLAYERS
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("start"); // start | game | result
  const [players, setPlayers] = useState({ p1: "", p2: "" });
  const [scores, setScores] = useState({ p1: 0, p2: 0 });
  const [draws, setDraws] = useState(0);
  const [lastResult, setLastResult] = useState(null);

  const handleStart = (p1, p2) => {
    setPlayers({ p1, p2 });
    setScores({ p1: 0, p2: 0 });
    setDraws(0);
    setScreen("game");
  };

  const handleResult = (res) => {
    setLastResult(res);
    if (res.winner === "X") setScores(s => ({ ...s, p1: s.p1 + 1 }));
    else if (res.winner === "O") setScores(s => ({ ...s, p2: s.p2 + 1 }));
    else setDraws(d => d + 1);
    setTimeout(() => setScreen("result"), 900);
  };

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <div className="grid-lines" />
        {screen === "start" && (
          <StartScreen onStart={handleStart} />
        )}
        {screen === "game" && (
          <GameScreen
            key={`game-${scores.p1}-${scores.p2}-${draws}`}
            p1={players.p1}
            p2={players.p2}
            scores={scores}
            draws={draws}
            onResult={handleResult}
            onMenu={() => setScreen("start")}
          />
        )}
        {screen === "result" && (
          <ResultScreen
            winner={lastResult?.winner}
            p1={players.p1}
            p2={players.p2}
            scores={scores}
            draws={draws}
            onRematch={() => setScreen("game")}
            onMenu={() => setScreen("start")}
          />
        )}
      </div>
    </>
  );
}
