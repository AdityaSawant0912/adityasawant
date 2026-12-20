"use client";

import { useEffect, useState } from "react";
import { track } from "../analytics";

const use = (demo, action, value) => track("demo.use", { demo, action, value: value ?? null });

// --- Optimus: the same bucketing maths as @useoptimus/core ---
function fnv1a(input) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
function avalanche(h) {
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}
const bucket = (user, flag) => avalanche(fnv1a(`${user}:${flag}`)) % 10000;
const USERS = Array.from({ length: 100 }, (_, i) => `user-${i + 1}`);

function Optimus() {
  const [pct, setPct] = useState(30);
  const [flag, setFlag] = useState("new-checkout");
  const [killed, setKilled] = useState(false);
  // a kill switch is remote state `enabled: false`: it beats the rollout for everyone
  const on = USERS.map((u) => !killed && bucket(u, flag) < pct * 100);
  return (
    <div className="demo">
      <div className="row">
        {["new-checkout", "dark-mode"].map((f) => (
          <button key={f} type="button" aria-pressed={flag === f} onClick={() => (setFlag(f), use("optimus", "flag", f))}>
            {f}
          </button>
        ))}
        <button type="button" className="kill" aria-pressed={killed} onClick={() => (setKilled(!killed), use("optimus", "kill", !killed))}>
          {killed ? "kill switch: on" : "kill switch"}
        </button>
      </div>
      <div className="users" aria-hidden="true">
        {on.map((v, i) => (
          <i key={i} className={v ? "on" : ""} />
        ))}
      </div>
      <label>
        {killed
          ? `Killed: enabled: false turns ${flag} off for all 100 users, whatever the rollout`
          : `Roll out to ${pct}% — ${on.filter(Boolean).length} of 100 users get it`}
        <input type="range" min="0" max="100" value={pct} disabled={killed} onChange={(e) => setPct(+e.target.value)}
          onPointerUp={() => use("optimus", "rollout", pct)} onKeyUp={() => use("optimus", "rollout", pct)} />
      </label>
    </div>
  );
}

// --- bro ---
const BRO = [
  { cmd: "bro proj", out: ['cd ~/projects/myapp && code .', "your shell moves into myapp"] },
  { cmd: "bro gs", out: ["git status", "runs in the current folder"] },
  { cmd: "bro -n proj", out: ["cd ~/projects/myapp && code .", "dry run, nothing executes"] },
];

function Bro() {
  const [i, setI] = useState(0);
  return (
    <div className="demo">
      <div className="row">
        {BRO.map((b, n) => (
          <button key={b.cmd} type="button" aria-pressed={i === n} onClick={() => (setI(n), use("bro", "command", b.cmd))}>
            {b.cmd}
          </button>
        ))}
      </div>
      <pre aria-live="polite">
        {`$ ${BRO[i].cmd}\n`}
        <b>{BRO[i].out[0]}</b>
        {`\n# ${BRO[i].out[1]}`}
      </pre>
    </div>
  );
}

// --- Herald (simulated delivery) ---
const CHANNELS = ["slack", "email", "in-app"];

function Herald() {
  const [step, setStep] = useState(0); // 0 idle, 1 sending, 2 retrying, 3 done
  useEffect(() => {
    if (step === 0 || step === 3) return;
    const t = setTimeout(() => setStep(step + 1), 900);
    return () => clearTimeout(t);
  }, [step]);
  const state = (c) => {
    if (step === 0) return "waiting";
    if (step === 1) return "sending";
    if (c === "email" && step === 2) return "retrying";
    return "delivered";
  };
  return (
    <div className="demo">
      <button type="button" className="go" disabled={step === 1 || step === 2} onClick={() => (setStep(1), use("herald", "send"))}>
        Send lead.created
      </button>
      <ul className="lanes" aria-live="polite">
        {CHANNELS.map((c) => (
          <li key={c} data-state={state(c)}>
            <span>{c}</span>
            <span>{state(c)}</span>
          </li>
        ))}
      </ul>
      <small>Simulation: email fails once and retries without holding up the others.</small>
    </div>
  );
}

// --- Vantage: counts this visit, in memory only ---
function Vantage() {
  const [events, setEvents] = useState([{ name: "pageview", n: 1 }]);
  useEffect(() => {
    const add = (name) =>
      setEvents((list) => {
        const [head, ...rest] = list;
        if (head.name === name) return [{ name, n: head.n + 1 }, ...rest];
        return [{ name, n: 1 }, ...list].slice(0, 4);
      });
    const click = () => add("click");
    let depth = 0;
    const scroll = () => {
      const d = Math.floor(((window.scrollY + window.innerHeight) / document.body.scrollHeight) * 4) * 25;
      if (d > depth) {
        depth = d;
        add(`scrolled ${d}%`);
      }
    };
    window.addEventListener("click", click);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("click", click);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return (
    <div className="demo">
      <ul className="lanes">
        {events.map((e, i) => (
          <li key={events.length - i} data-state="delivered">
            <span>{e.name}</span>
            <span>×{e.n}</span>
          </li>
        ))}
      </ul>
      <small>Your clicks and scrolls on this page. The real Vantage tracker records this visit too, for my own analytics.</small>
    </div>
  );
}

// --- Syllabus agent (sample results, rule IDs from the real grad rule set) ---
const SYLLABI = [
  {
    name: "copied from last fall",
    rules: [
      ["ACADEMIC_INTEGRITY", "satisfied"],
      ["GRADING_POLICY", "missing", "weights total 90, not 100"],
      ["GENERATIVE_AI", "missing", "new grad requirement"],
    ],
    ok: false,
    verdict: "Sent back to the instructor with 2 quoted problems and suggested wording.",
  },
  {
    name: "reworded AI policy",
    rules: [
      ["ACADEMIC_INTEGRITY", "satisfied"],
      ["GRADING_POLICY", "satisfied"],
      ["GENERATIVE_AI", "uncertain", "reworded, can't confirm"],
    ],
    ok: false,
    verdict: "Flagged for a reviewer. The agent never guesses past what it can quote.",
  },
  {
    name: "all in order",
    rules: [
      ["ACADEMIC_INTEGRITY", "satisfied"],
      ["GRADING_POLICY", "satisfied"],
      ["GENERATIVE_AI", "satisfied"],
    ],
    ok: true,
    verdict: "Ready for approval. A person still signs off; the agent has no approve tool.",
  },
];

function Syllabus() {
  const [i, setI] = useState(0);
  const s = SYLLABI[i];
  return (
    <div className="demo">
      <div className="row">
        {SYLLABI.map((x, n) => (
          <button key={x.name} type="button" aria-pressed={i === n} onClick={() => (setI(n), use("syllabus", "sample", x.name))}>
            {x.name}
          </button>
        ))}
      </div>
      <ul className="lanes" aria-live="polite">
        {s.rules.map(([rule, state, why]) => (
          <li key={rule} data-state={state}>
            <span>{rule}</span>
            <span>{why ? `${state}: ${why}` : state}</span>
          </li>
        ))}
      </ul>
      <p className={`verdict ${s.ok ? "ok" : "no"}`}>
        <strong>{s.ok ? "Ready" : "Not ready"}</strong> {s.verdict}
      </p>
      <small>Sample results, 3 of the 11 required graduate rules.</small>
    </div>
  );
}

// --- Kibitz: pick a move in a real opening trap. Evals are Stockfish 19 at depth 20 (white's
// point of view); labels use Kibitz's own thresholds on expected-points loss. Generated by a
// script against the real engine, not hand-written.
const KIBITZ = [
  {
    name: "Scholar's mate threat",
    moves: "e4 e5 Qh5 Nc6 Bc4",
    side: "b",
    before: "−0.24",
    ask: "White threatens Qxf7#. Your reply?",
    board: [
      "r.bqkbnr",
      "pppp.ppp",
      "..n.....",
      "....p..Q",
      "..B.P...",
      "........",
      "PPPP.PPP",
      "RNB.K.NR"
    ],
    cands: [
      {
        san: "g6",
        from: "g7",
        to: "g6",
        label: "best",
        evalText: "−0.38",
        note: "Kicks the queen and keeps f7 covered."
      },
      {
        san: "Qe7",
        from: "d8",
        to: "e7",
        label: "good",
        evalText: "0.00",
        note: "Guards f7, but blocks the bishop."
      },
      {
        san: "Nh6",
        from: "g8",
        to: "h6",
        label: "good",
        evalText: "+0.24",
        note: "Covers f7 from the rim."
      },
      {
        san: "Nf6",
        from: "g8",
        to: "f6",
        label: "blunder",
        evalText: "M1",
        note: "Attacks the queen, but leaves f7 open.",
        reply: {
          san: "Qxf7#",
          from: "h5",
          to: "f7"
        }
      }
    ]
  },
  {
    name: "Fool's mate threat",
    moves: "f3 e5",
    side: "w",
    before: "−0.74",
    ask: "1.f3 already weakened your king. Careful.",
    board: [
      "rnbqkbnr",
      "pppp.ppp",
      "........",
      "....p...",
      "........",
      ".....P..",
      "PPPPP.PP",
      "RNBQKBNR"
    ],
    cands: [
      {
        san: "e4",
        from: "e2",
        to: "e4",
        label: "excellent",
        evalText: "−0.96",
        note: "Grabs the centre; Black stays a little better."
      },
      {
        san: "Nc3",
        from: "b1",
        to: "c3",
        label: "best",
        evalText: "−0.72",
        note: "Develops and keeps the damage small."
      },
      {
        san: "e3",
        from: "e2",
        to: "e3",
        label: "best",
        evalText: "−0.68",
        note: "Opens e2 for the king to breathe."
      },
      {
        san: "g4",
        from: "g2",
        to: "g4",
        label: "blunder",
        evalText: "−M1",
        note: "Opens the diagonal to your king.",
        reply: {
          san: "Qh4#",
          from: "d8",
          to: "h4"
        }
      }
    ]
  },
  {
    name: "Légal's trap",
    moves: "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6",
    side: "w",
    before: "+2.50",
    ask: "Black's bishop pins your knight. Is it really pinned?",
    board: [
      "rn.qkbnr",
      "ppp..p.p",
      "...p..p.",
      "....p...",
      "..B.P.b.",
      "..N..N..",
      "PPPP.PPP",
      "R.BQK..R"
    ],
    cands: [
      {
        san: "Nxe5",
        from: "f3",
        to: "e5",
        label: "best",
        evalText: "+2.58",
        note: "Ignores the pin: Bxd1 runs into Bxf7+ and Nd5#."
      },
      {
        san: "h3",
        from: "h2",
        to: "h3",
        label: "mistake",
        evalText: "+0.95",
        note: "Natural, but lets Black off the hook.",
        reply: {
          san: "Bxf3",
          from: "g4",
          to: "f3"
        }
      },
      {
        san: "O-O",
        from: "e1",
        to: "g1",
        label: "mistake",
        evalText: "+0.46",
        note: "Safe, but misses the shot.",
        reply: {
          san: "Nf6",
          from: "g8",
          to: "f6"
        }
      },
      {
        san: "d3",
        from: "d2",
        to: "d3",
        label: "mistake",
        evalText: "+0.59",
        note: "Solid, but misses the shot.",
        reply: {
          san: "Nc6",
          from: "b8",
          to: "c6"
        }
      }
    ]
  },
  {
    name: "Fried Liver",
    moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5",
    side: "b",
    before: "+0.18",
    ask: "White took on d5 and the knight eyes f7. Recapture?",
    board: [
      "r.bqkb.r",
      "ppp..ppp",
      "..n..n..",
      "...Pp.N.",
      "..B.....",
      "........",
      "PPPP.PPP",
      "RNBQK..R"
    ],
    cands: [
      {
        san: "Na5",
        from: "c6",
        to: "a5",
        label: "best",
        evalText: "+0.19",
        note: "Hits the bishop. The main line."
      },
      {
        san: "Nd4",
        from: "c6",
        to: "d4",
        label: "good",
        evalText: "+0.58",
        note: "The Fritz Variation: playable."
      },
      {
        san: "b5",
        from: "b7",
        to: "b5",
        label: "good",
        evalText: "+0.45",
        note: "The Ulvestad: playable."
      },
      {
        san: "Nxd5",
        from: "f6",
        to: "d5",
        label: "inaccuracy",
        evalText: "+1.18",
        note: "Natural, but walks into Nxf7, the Fried Liver attack."
      }
    ]
  },
  {
    name: "Blackburne Shilling",
    moves: "e4 e5 Nf3 Nc6 Bc4 Nd4",
    side: "w",
    before: "+1.25",
    ask: "Black's knight jumped to d4 and left e5 loose. Grab it?",
    board: [
      "r.bqkbnr",
      "pppp.ppp",
      "........",
      "....p...",
      "..BnP...",
      ".....N..",
      "PPPP.PPP",
      "RNBQK..R"
    ],
    cands: [
      {
        san: "Nxd4",
        from: "f3",
        to: "d4",
        label: "best",
        evalText: "+1.36",
        note: "Trades off the annoying knight."
      },
      {
        san: "O-O",
        from: "e1",
        to: "g1",
        label: "excellent",
        evalText: "+1.14",
        note: "Calm and good."
      },
      {
        san: "c3",
        from: "c2",
        to: "c3",
        label: "inaccuracy",
        evalText: "+0.53",
        note: "Kicks the knight, but too slow."
      },
      {
        san: "Nxe5",
        from: "f3",
        to: "e5",
        label: "mistake",
        evalText: "−0.53",
        note: "Grabs a pawn, but Qg5 hits e5 and g2 at once.",
        reply: {
          san: "Qg5",
          from: "d8",
          to: "g5"
        }
      }
    ]
  },
  {
    name: "Englund Gambit",
    moves: "d4 e5 dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2",
    side: "w",
    before: "+2.43",
    ask: "Black's queen took b2 and eyes your rook.",
    board: [
      "r.b.kbnr",
      "pppp.ppp",
      "..n.....",
      "....P...",
      "........",
      ".....N..",
      "PqPBPPPP",
      "RN.QKB.R"
    ],
    cands: [
      {
        san: "Nc3",
        from: "b1",
        to: "c3",
        label: "excellent",
        evalText: "+2.31",
        note: "Covers the rook and stays clearly better."
      },
      {
        san: "e3",
        from: "e2",
        to: "e3",
        label: "blunder",
        evalText: "−5.57",
        note: "Leaves the rook: Qxa1.",
        reply: {
          san: "Qxa1",
          from: "b2",
          to: "a1"
        }
      },
      {
        san: "Qc1",
        from: "d1",
        to: "c1",
        label: "blunder",
        evalText: "−7.20",
        note: "Looks like it defends, but the knight on b1 blocks it: Qxa1.",
        reply: {
          san: "Qxa1",
          from: "b2",
          to: "a1"
        }
      },
      {
        san: "Bc3",
        from: "d2",
        to: "c3",
        label: "blunder",
        evalText: "−7.03",
        note: "Bb4 pins the bishop and wins it.",
        reply: {
          san: "Bb4",
          from: "f8",
          to: "b4"
        }
      }
    ]
  },
  {
    name: "Petrov Defence",
    moves: "e4 e5 Nf3 Nf6 Nxe5",
    side: "b",
    before: "+0.43",
    ask: "White took on e5. Take back on e4 right away?",
    board: [
      "rnbqkb.r",
      "pppp.ppp",
      ".....n..",
      "....N...",
      "....P...",
      "........",
      "PPPP.PPP",
      "RNBQKB.R"
    ],
    cands: [
      {
        san: "d6",
        from: "d7",
        to: "d6",
        label: "best",
        evalText: "+0.39",
        note: "Kicks the knight first. The main line."
      },
      {
        san: "Qe7",
        from: "d8",
        to: "e7",
        label: "good",
        evalText: "+0.83",
        note: "Playable, but awkward."
      },
      {
        san: "Nc6",
        from: "b8",
        to: "c6",
        label: "mistake",
        evalText: "+2.06",
        note: "The Stafford Gambit: a pawn down for a quick attack.",
        reply: {
          san: "Nxc6",
          from: "e5",
          to: "c6"
        }
      },
      {
        san: "Nxe4",
        from: "f6",
        to: "e4",
        label: "excellent",
        evalText: "+0.56",
        note: "Grabs back at once, and it holds."
      }
    ]
  },
  {
    name: "Elephant trap",
    moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5",
    side: "w",
    before: "+0.30",
    ask: "The d5 pawn looks pinned by your bishop. Free pawn?",
    board: [
      "r.bqkb.r",
      "pppn.ppp",
      ".....n..",
      "...p..B.",
      "...P....",
      "..N.....",
      "PP..PPPP",
      "R..QKBNR"
    ],
    cands: [
      {
        san: "e3",
        from: "e2",
        to: "e3",
        label: "best",
        evalText: "+0.30",
        note: "Solid main line."
      },
      {
        san: "Nf3",
        from: "g1",
        to: "f3",
        label: "excellent",
        evalText: "+0.22",
        note: "Develops. Fine."
      },
      {
        san: "Qc2",
        from: "d1",
        to: "c2",
        label: "best",
        evalText: "+0.28",
        note: "Also fine."
      },
      {
        san: "Nxd5",
        from: "c3",
        to: "d5",
        label: "blunder",
        evalText: "−6.10",
        note: "Looks free, but Nxd5 Bxd8 Bb4+ wins material back and more.",
        reply: {
          san: "Nxd5",
          from: "f6",
          to: "d5"
        }
      }
    ]
  },
  {
    name: "Caro-Kann smothered mate",
    moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2",
    side: "b",
    before: "+0.24",
    ask: "White's queen sits on the e-file behind the knight.",
    board: [
      "r.bqkbnr",
      "pp.npppp",
      "..p.....",
      "........",
      "...PN...",
      "........",
      "PPP.QPPP",
      "R.B.KBNR"
    ],
    cands: [
      {
        san: "Ndf6",
        from: "d7",
        to: "f6",
        label: "best",
        evalText: "+0.26",
        note: "Kicks the knight and keeps d7 clear."
      },
      {
        san: "e6",
        from: "e7",
        to: "e6",
        label: "good",
        evalText: "+0.73",
        note: "Solid, but passive."
      },
      {
        san: "Nb6",
        from: "d7",
        to: "b6",
        label: "inaccuracy",
        evalText: "+0.99",
        note: "A little slow."
      },
      {
        san: "Ngf6",
        from: "g8",
        to: "f6",
        label: "blunder",
        evalText: "M1",
        note: "Blocks d7's escape: Nd6# is smothered mate.",
        reply: {
          san: "Nd6#",
          from: "e4",
          to: "d6"
        }
      }
    ]
  },
  {
    name: "Budapest trap",
    moves: "d4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 a3 Ngxe5",
    side: "w",
    before: "+0.36",
    ask: "Black's bishop on b4 is hanging. Take it?",
    board: [
      "r.b.k..r",
      "ppppqppp",
      "..n.....",
      "....n...",
      ".bP..B..",
      "P....N..",
      ".P.NPPPP",
      "R..QKB.R"
    ],
    cands: [
      {
        san: "Nxe5",
        from: "f3",
        to: "e5",
        label: "best",
        evalText: "+0.35",
        note: "Simply takes back."
      },
      {
        san: "e3",
        from: "e2",
        to: "e3",
        label: "excellent",
        evalText: "+0.22",
        note: "Fine."
      },
      {
        san: "Bxe5",
        from: "f4",
        to: "e5",
        label: "excellent",
        evalText: "+0.16",
        note: "Fine."
      },
      {
        san: "axb4",
        from: "a3",
        to: "b4",
        label: "blunder",
        evalText: "−M1",
        note: "Takes the bishop, but Nd3# is mate.",
        reply: {
          san: "Nd3#",
          from: "e5",
          to: "d3"
        }
      }
    ]
  }
];
const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const LABEL = { best: "Best", excellent: "Excellent", good: "Good", inaccuracy: "Inaccuracy", mistake: "Mistake", blunder: "Blunder" };
const sqAt = (sq) => [8 - +sq[1], sq.charCodeAt(0) - 97];
const moved = (board, { from, to }) => {
  const b = board.map((r) => r.split(""));
  const [fr, fc] = sqAt(from);
  const [tr, tc] = sqAt(to);
  b[tr][tc] = b[fr][fc];
  b[fr][fc] = ".";
  if (b[tr][tc] === "K" && from === "e1" && to === "g1") (b[7][5] = "R"), (b[7][7] = ".");
  return b.map((r) => r.join(""));
};
const numbered = (moves) =>
  moves.split(" ").map((m, i) => (i % 2 ? m : `${i / 2 + 1}.${m}`)).join(" ");

function Kibitz() {
  const [n, setN] = useState(0); // first render is server-safe; a random one is picked on mount
  const [pick, setPick] = useState(null);
  const [replied, setReplied] = useState(false);
  useEffect(() => setN(Math.floor(Math.random() * KIBITZ.length)), []);
  const s = KIBITZ[n];
  const m = s.cands.find((k) => k.san === pick);
  useEffect(() => {
    setReplied(false);
    if (!m?.reply) return;
    const t = setTimeout(() => setReplied(true), 900); // the opponent punishes it
    return () => clearTimeout(t);
  }, [m]);
  const shuffle = () => {
    const next = (n + 1 + Math.floor(Math.random() * (KIBITZ.length - 1))) % KIBITZ.length; // never the same one
    setN(next);
    setPick(null);
    use("kibitz", "shuffle", KIBITZ[next].name);
  };
  let board = m ? moved(s.board, m) : s.board;
  if (m?.reply && replied) board = moved(board, m.reply);
  const last = m?.reply && replied ? m.reply : m;
  const flip = s.side === "b"; // the side to move plays from the bottom
  const rows = flip ? [...board].reverse().map((r) => [...r].reverse().join("")) : board;
  return (
    <div className="demo kibitz-demo">
      <div className="kb-head">
        <span>
          <strong>{s.name}</strong> {numbered(s.moves)}
        </span>
        <button type="button" className="kb-shuffle" onClick={shuffle} aria-label="Another position" title="Another position">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
          </svg>
        </button>
      </div>
      <div className="kb-play">
        <div className="kb-board" role="img" aria-label={`${s.name}: ${m ? `after ${m.san}${replied && m.reply ? ` ${m.reply.san}` : ""}` : `${s.side === "w" ? "White" : "Black"} to move`}`}>
          {rows.flatMap((row, r) =>
            row.split("").map((ch, c) => {
              const rr = flip ? 7 - r : r;
              const cc = flip ? 7 - c : c;
              const sq = String.fromCharCode(97 + cc) + (8 - rr);
              const hl = last && (sq === last.from || sq === last.to);
              return (
                <span key={sq} className={`${(rr + cc) % 2 ? "dk" : "lt"}${hl ? " hl" : ""}`}>
                  {ch !== "." && <i className={ch === ch.toUpperCase() ? "w" : "b"}>{GLYPH[ch.toLowerCase()] + "\uFE0E"}</i>}
                </span>
              );
            }),
          )}
        </div>
        <div className="kb-side">
          <p>
            {s.side === "w" ? "White" : "Black"} to move ({s.before}). {s.ask}
          </p>
          <div className="row">
            {s.cands.map((k) => (
              <button key={k.san} type="button" aria-pressed={pick === k.san} onClick={() => (setPick(k.san), use("kibitz", "move", `${s.name}: ${k.san}`))}>
                {k.san}
              </button>
            ))}
          </div>
          <p className="kb-verdict" aria-live="polite" data-label={m?.label}>
            {m ? (
              <>
                <strong>{LABEL[m.label]}</strong> {m.evalText}. {m.note}
                {m.reply && replied && ` ${s.side === "w" ? "Black" : "White"} plays ${m.reply.san}.`}
              </>
            ) : (
              "Pick a move to see how Kibitz labels it."
            )}
          </p>
        </div>
      </div>
      <small>Real Stockfish 19 evaluations (depth 20), labelled with the same thresholds the app uses. {KIBITZ.length} positions: shuffle for another.</small>
    </div>
  );
}

// --- Larder ---
function Larder() {
  const [stock, setStock] = useState({ Eggs: 6, "Oat milk": 2, Rice: 1 });
  return (
    <div className="demo">
      <ul className="lanes">
        {Object.entries(stock).map(([k, v]) => (
          <li key={k}>
            <span>{v ? k : `${k} (on grocery list)`}</span>
            <button type="button" onClick={() => (setStock({ ...stock, [k]: v ? v - 1 : 3 }), use("larder", v ? "use" : "bought", k))}>
              {v ? `use 1 of ${v}` : "bought"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const DEMOS = { optimus: Optimus, bro: Bro, herald: Herald, vantage: Vantage, syllabus: Syllabus, kibitz: Kibitz, larder: Larder };

export default function Demo({ id }) {
  const C = DEMOS[id];
  return <C />;
}
