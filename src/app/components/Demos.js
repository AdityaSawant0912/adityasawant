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

// --- Kibitz: pick Black's reply in a real opening trap; evals are Stockfish 19 at depth 20 ---
// Position after 1.e4 e5 2.Qh5 Nc6 3.Bc4 (Black to move, -0.24). Labels use Kibitz's own
// thresholds on expected-points loss.
const START = [
  "r.bqkbnr",
  "pppp.ppp",
  "..n.....",
  "....p..Q",
  "..B.P...",
  "........",
  "PPPP.PPP",
  "RNB.K.NR",
];
const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const KIBITZ = [
  { san: "g6", from: "g7", to: "g6", label: "best", evalText: "−0.38", note: "Kicks the queen and keeps f7 covered." },
  { san: "Qe7", from: "d8", to: "e7", label: "good", evalText: "0.00", note: "Guards f7, but blocks the bishop." },
  { san: "Nh6", from: "g8", to: "h6", label: "good", evalText: "+0.24", note: "Covers f7 from the rim." },
  { san: "Nf6??", from: "g8", to: "f6", label: "blunder", evalText: "M1", note: "Attacks the queen, but leaves f7 open.", reply: { san: "Qxf7#", from: "h5", to: "f7" } },
];
const LABEL = { best: "Best", good: "Good", blunder: "Blunder" };
const sqAt = (sq) => [8 - +sq[1], sq.charCodeAt(0) - 97];
const moved = (board, { from, to }) => {
  const b = board.map((r) => r.split(""));
  const [fr, fc] = sqAt(from);
  const [tr, tc] = sqAt(to);
  b[tr][tc] = b[fr][fc];
  b[fr][fc] = ".";
  return b.map((r) => r.join(""));
};

function Kibitz() {
  const [pick, setPick] = useState(null);
  const [replied, setReplied] = useState(false);
  const m = KIBITZ.find((k) => k.san === pick);
  useEffect(() => {
    setReplied(false);
    if (!m?.reply) return;
    const t = setTimeout(() => setReplied(true), 900); // White answers the blunder
    return () => clearTimeout(t);
  }, [m]);
  let board = m ? moved(START, m) : START;
  if (m?.reply && replied) board = moved(board, m.reply);
  const last = m?.reply && replied ? m.reply : m;
  return (
    <div className="demo kibitz-demo">
      <div className="kb-play">
        <div className="kb-board" role="img" aria-label={m ? `Position after ${m.san}${replied && m.reply ? ` ${m.reply.san}` : ""}` : "Position after 1.e4 e5 2.Qh5 Nc6 3.Bc4, Black to move"}>
          {board.flatMap((row, r) =>
            row.split("").map((ch, c) => {
              const sq = String.fromCharCode(97 + c) + (8 - r);
              const hl = last && (sq === last.from || sq === last.to);
              return (
                <span key={sq} className={`${(r + c) % 2 ? "dk" : "lt"}${hl ? " hl" : ""}`}>
                  {ch !== "." && <i className={ch === ch.toUpperCase() ? "w" : "b"}>{GLYPH[ch.toLowerCase()] + "\uFE0E"}</i>}
                </span>
              );
            }),
          )}
        </div>
        <div className="kb-side">
          <p>Black to move. White threatens Qxf7#. Your reply?</p>
          <div className="row">
            {KIBITZ.map((k) => (
              <button key={k.san} type="button" aria-pressed={pick === k.san} onClick={() => (setPick(k.san), use("kibitz", "move", k.san))}>
                {k.san.replace("??", "")}
              </button>
            ))}
          </div>
          <p className="kb-verdict" aria-live="polite" data-label={m?.label}>
            {m ? (
              <>
                <strong>{LABEL[m.label]}</strong> {m.evalText}. {m.note}
                {m.reply && replied && ` White plays ${m.reply.san}.`}
              </>
            ) : (
              "Pick a move to see how Kibitz labels it."
            )}
          </p>
        </div>
      </div>
      <small>Real Stockfish 19 evaluations (depth 20), labelled with the same thresholds the app uses.</small>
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
