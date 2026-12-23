import { useEffect, useRef, useState } from "react";
import { TOKENS, TYPO, buttonStyles, formatNumber } from "../attack-selection/vizTheme";
import DATA from "./token-signals.json";

// What each learning signal says about each token of one answer. Real numbers
// from token_signals.py (post folder, viz/): a 0.5B student, a 7B teacher, one
// word problem. Token fills show a signed update or, in the uncertainty view,
// an unsigned entropy value.
//
// Deliberately not named *Figure: remarkCrossRefs counts any component whose
// name ends in "Figure", and TokenSignalFigure.astro already wraps this one.

const pct = (p) => (p >= 0.995 ? ">99%" : p < 0.01 ? "<1%" : `${Math.round(p * 100)}%`);
const signed = (v, d = 1) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${formatNumber(Math.abs(v), d)}`;
const show = (t) => JSON.stringify(t.replace(/\n/g, "↵")).slice(1, -1);

const { demo, student, rl, gold } = DATA;
const MISTAKE = student.mistake;
const STUDENT_NAME = DATA.meta.student.split("/")[1];
const TEACHER_NAME = DATA.meta.teacher.split("/")[1];

// Entropy: the top fifth of positions are "forks" (Wang et al. 2025 found RL
// mostly changes roughly this share of tokens).
const FORK_CUTOFF = (() => {
  const hs = student.tokens.map((t) => t.entropy).sort((a, b) => b - a);
  return hs[Math.max(0, Math.ceil(hs.length * 0.2) - 1)];
})();

const VIEWS = {
  sft: {
    label: "SFT",
    familyColor: "var(--ts-demo)",
    texts: [{ key: "demo", tokens: demo.tokens, tag: `Teacher's demonstration (${TEACHER_NAME}), not the student's answer` }],
    mark: (t) => (t.surprise / 4) ** 0.75,
    tip: (t) => [`Student gave it ${pct(t.p)}`, `Surprisal: ${formatNumber(t.surprise, 1)}`],
    legend:
      "The student learns to imitate every token of the demonstration. The strongest highlights show which tokens the student found most surprising.",
  },
  dpo: {
    label: "DPO",
    familyColor: "var(--ts-pref)",
    texts: [
      { key: "chosen", tokens: demo.tokens, tag: "Preferred answer", uniformMark: 0.55 },
      { key: "rejected", tokens: student.tokens, tag: "Rejected answer", uniformMark: -0.55 },
    ],
    legend:
      "A pair of answers, one marked better. The whole preferred answer is pushed up and the whole rejected one down, one judgment per answer.",
  },
  opd: {
    label: "On-policy distillation",
    familyColor: "var(--ts-teacher)",
    texts: [{ key: "student", tokens: student.tokens, tag: `Student's own answer (${STUDENT_NAME}): ${student.answer}, wrong`, own: true }],
    mark: (t) => Math.sign(t.opd) * (Math.abs(t.opd) / 6) ** 0.7,
    tip: (t) => [
      `Teacher ${pct(t.pTeacher)} vs student ${pct(t.pStudent)}`,
      `Score: ${signed(t.opd)}`,
      t.opd < -1 && t.teacherTop !== t.t ? `Teacher would write “${show(t.teacherTop)}”` : null,
    ],
    legend:
      "The teacher scores each token the student wrote. Teal means the teacher gave that token a higher probability than the student did. Rose means the teacher gave it a lower probability.",
  },
  rl: {
    label: "RL",
    familyColor: "var(--ts-reward)",
    texts: [{ key: "student", tokens: student.tokens, tag: `Student's own answer (${STUDENT_NAME}): ${student.answer}, wrong`, own: true }],
    mark: () => Math.sign(rl.advantage) * (Math.abs(rl.advantage) / 1.5) ** 0.7,
    tip: () => [`Same for every token: ${signed(rl.advantage, 2)}`],
    legend: `One number for the whole answer. The final answer is wrong, and ${rl.nCorrect} of ${rl.nSamples} tries at this prompt were right, so this one scores ${signed(rl.advantage, 2)}, and every token gets that same push down.`,
  },
  entropy: {
    label: "Forks",
    texts: [{ key: "student", tokens: student.tokens, tag: `Student's own answer (${STUDENT_NAME})`, own: true }],
    mark: (t) => (t.entropy / 3) ** 0.8,
    tip: (t) => [`Uncertainty: ${formatNumber(t.entropy, 2)} bits`, t.entropy >= FORK_CUTOFF ? "A fork (top fifth)" : null],
    legend:
      "This view shows how unsure the student was before each token. Stronger shading means more uncertainty. The outlines mark the most uncertain fifth of positions.",
  },
};

const GRID = [
  { row: "Someone else's text", cells: ["sft", "dpo"] },
  { row: "The model's own text", cells: ["opd", "rl"] },
];

const CSS = `
  .ts-widget {
    --ts-demo: #2e8b57;
    --ts-pref: #b7791f;
    --ts-reward: #8a55c2;
    --ts-teacher: #2f6fb8;
    --ts-more: #65cece;
    --ts-less: #ed93b0;
    color: rgb(var(--gray-dark));
    font-family: ${TYPO.body};
    background: ${TOKENS.panelBg};
    border: 1px solid ${TOKENS.border};
    border-radius: 8px;
    padding: 16px;
    text-align: left;
  }
  [data-effective-theme="dark"] .ts-widget {
    --ts-demo: #6fbf8e;
    --ts-pref: #e8b04a;
    --ts-reward: #b48ad8;
    --ts-teacher: #6aa2e0;
    --ts-more: #126b70;
    --ts-less: #873750;
  }
  .ts-prompt {
    background: ${TOKENS.surfaceSoft};
    border-radius: 6px;
    padding: 8px 12px;
    margin: 0 0 14px;
    font-size: 15px;
    line-height: 1.5;
  }
  .ts-kicker {
    display: block;
    font-family: ${TYPO.mono};
    font-size: 12px;
    color: ${TOKENS.textMuted};
    margin-bottom: 2px;
  }
  .ts-grid {
    display: grid;
    grid-template-columns: minmax(0, auto) minmax(0, 1fr) minmax(0, 1fr);
    gap: 6px;
    align-items: stretch;
    margin: 0 0 8px;
  }
  .ts-colhead, .ts-rowhead {
    font-family: ${TYPO.mono};
    font-size: 12px;
    color: ${TOKENS.textMuted};
    line-height: 1.25;
  }
  .ts-colhead { text-align: center; align-self: end; }
  .ts-rowhead { display: flex; align-items: center; max-width: 9.5em; }
  .ts-grid button, .ts-extra button { width: 100%; height: 100%; text-align: center; line-height: 1.2; }
  .ts-grid button::before {
    content: "";
    width: 0.45rem;
    height: 0.45rem;
    border-radius: 50%;
    background: var(--ts-family);
    flex: none;
    margin-inline-end: 0.4rem;
  }
  .ts-mark-key {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.3rem 0.8rem;
    margin: 0 0 0.6rem;
    color: ${TOKENS.textMuted};
    font: 12px/1.4 ${TYPO.mono};
  }
  .ts-mark-key > span { white-space: nowrap; }
  .ts-mark-sample {
    display: inline-block;
    padding: 2px 3px;
    margin-inline-end: 0.35em;
  }
  .ts-update-scale {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 0.2rem 0.4rem;
    max-width: 20rem;
  }
  .ts-update-scale > :last-child { text-align: end; }
  .ts-update-scale::before {
    content: "";
    grid-column: 1 / -1;
    height: 0.6rem;
    border-radius: 3px;
    background: linear-gradient(to right, var(--ts-less), ${TOKENS.panelBg} 50%, var(--ts-more));
  }
  .ts-widget [data-mark="up"] {
    --ts-highlight: var(--ts-more);
  }
  .ts-widget [data-mark="down"] {
    --ts-highlight: var(--ts-less);
  }
  .ts-tok:is([data-mark="up"], [data-mark="down"]) {
    background-color: color-mix(in srgb, var(--ts-highlight) calc(100% * var(--ts-strength)), transparent);
  }
  .ts-widget [data-mark="uncertain"] {
    background-color: color-mix(in srgb, currentColor calc(26% * var(--ts-strength, 1)), transparent);
  }
  .ts-extra {
    display: grid;
    grid-template-columns: minmax(0, auto) minmax(0, 2fr);
    gap: 6px;
    margin: 0 0 14px;
  }
  .ts-text {
    position: relative;
    font-family: ${TYPO.mono};
    font-size: 14.5px;
    line-height: 1.9;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    border-radius: 6px;
    padding: 2px 0;
    outline: none;
  }
  .ts-text:focus-visible { box-shadow: ${TOKENS.focus}; }
  .ts-block + .ts-block { margin-top: 12px; }
  .ts-tag {
    font-family: ${TYPO.mono};
    font-size: 12px;
    color: ${TOKENS.textMuted};
    margin: 0 0 2px;
  }
  .ts-tok {
    padding: 2px 0;
    cursor: default;
    transition: background-color 0.25s ease;
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
  }
  .ts-tok.ts-active { outline: 2px solid rgb(var(--gray-dark)); outline-offset: 0; }
  .ts-tok.ts-fork { box-shadow: inset 0 0 0 1px currentColor; }
  .ts-bracket {
    font-weight: bold;
  }
  .ts-key {
    font-family: ${TYPO.mono};
    font-size: 12px;
    color: ${TOKENS.textMuted};
    margin: 2px 0 0;
  }
  .ts-nl { color: ${TOKENS.textDim}; }
  .ts-badge {
    display: inline-block;
    background: ${TOKENS.surfaceSoft};
    font-family: ${TYPO.mono};
    font-size: 12px;
    border-radius: 4px;
    padding: 0 6px;
    margin-left: 6px;
  }
  .ts-tip {
    position: absolute;
    z-index: 2;
    pointer-events: none;
    background: ${TOKENS.surface};
    border: 1px solid ${TOKENS.borderStrong};
    border-radius: 6px;
    padding: 5px 8px;
    font-size: 12.5px;
    line-height: 1.4;
    white-space: nowrap;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.18);
  }
  .ts-tip strong { font-family: ${TYPO.mono}; }
  .ts-legend {
    color: ${TOKENS.textMuted};
    font-size: 14.5px;
    line-height: 1.5;
    margin: 12px 0 0;
  }
  .ts-hint {
    color: ${TOKENS.textDim};
    font-size: 12.5px;
    margin: 6px 0 0;
  }
  @media (max-width: 480px) {
    .ts-widget { padding: 12px; }
    .ts-text { font-size: 13.5px; }
    .ts-grid button, .ts-extra button { font-size: 12.5px; padding: 6px 6px; }
  }
`;

function ViewButton({ id, view, setView }) {
  const v = VIEWS[id];
  return (
    <button type="button" aria-pressed={view === id} onClick={() => setView(id)}
      style={{ ...buttonStyles({ active: view === id, color: v.familyColor }), "--ts-family": v.familyColor }}>
      {v.label}
    </button>
  );
}

function Token({ tok, index, block, mark, uncertain, active, fork, mistake, onPick }) {
  const nl = tok.t.includes("\n");
  const visible = nl ? tok.t.replace(/\n+/g, "") : tok.t;
  return (
    <>
      {mistake && index === MISTAKE.start && <span aria-hidden="true" className="ts-bracket">[</span>}
      <span
        className={`ts-tok${active ? " ts-active" : ""}${fork ? " ts-fork" : ""}`}
        data-mark={uncertain ? "uncertain" : mark > 0 ? "up" : mark < 0 ? "down" : undefined}
        style={{ "--ts-strength": Math.min(1, Math.abs(mark)) }}
        data-block={block}
        data-index={index}
        onMouseEnter={() => onPick(block, index)}
        onClick={() => onPick(block, index)}
      >
        {visible}
        {nl && <span className="ts-nl">↵</span>}
      </span>
      {mistake && index === MISTAKE.end - 1 && <span aria-hidden="true" className="ts-bracket">]</span>}
      {nl && tok.t.replace(/[^\n]/g, "")}
    </>
  );
}

export default function TokenSignals() {
  const [view, setView] = useState("opd");
  const [active, setActive] = useState(null); // { block, index }
  const [tipPos, setTipPos] = useState(null);
  const wrapRef = useRef(null);
  const v = VIEWS[view];

  useEffect(() => setActive(null), [view]);

  // Place the tooltip above the active token, clamped inside the widget.
  useEffect(() => {
    if (!active || !wrapRef.current) return setTipPos(null);
    const el = wrapRef.current.querySelector(`[data-block="${active.block}"][data-index="${active.index}"]`);
    const tip = wrapRef.current.querySelector(".ts-tip");
    if (!el || !tip) return undefined;
    const box = wrapRef.current.getBoundingClientRect();
    const r = el.getClientRects()[0] ?? el.getBoundingClientRect();
    const w = tip.offsetWidth;
    const left = Math.max(0, Math.min(box.width - w, r.left - box.left + r.width / 2 - w / 2));
    // Always above the token, so it never covers the text still to be read;
    // on the first line it overlaps the controls instead.
    setTipPos({ left, top: r.top - box.top - tip.offsetHeight - 6 });
  }, [active, view]);

  const pick = (block, index) => setActive({ block, index });

  const onKey = (block, n) => (e) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End", "Escape"].includes(e.key)) return;
    e.preventDefault();
    if (e.key === "Escape") return setActive(null);
    const cur = active?.block === block ? active.index : -1;
    const next =
      e.key === "Home" ? 0 : e.key === "End" ? n - 1 : e.key === "ArrowRight" ? Math.min(n - 1, cur + 1) : Math.max(0, cur - 1);
    setActive({ block, index: next });
  };

  const activeBlock = active && v.texts.find((b) => b.key === active.block);
  const activeTok = activeBlock?.tokens[active.index];
  const tipLines = activeTok && v.tip ? v.tip(activeTok).filter(Boolean) : [];
  if (activeTok && view !== "entropy") {
    const mark = activeBlock.uniformMark ?? v.mark(activeTok);
    tipLines.unshift(mark > 0 ? "More likely" : mark < 0 ? "Less likely" : "No push");
  }

  return (
    <div className="ts-widget">
      <style>{CSS}</style>

      <p className="ts-prompt">
        <span className="ts-kicker">Prompt</span>
        {DATA.question}
      </p>

      <div className="ts-grid" role="group" aria-label="Learning signal">
        <span />
        <span className="ts-colhead">Signal on every token</span>
        <span className="ts-colhead">One signal per response</span>
        {GRID.map(({ row, cells }) => (
          <div key={row} style={{ display: "contents" }}>
            <span className="ts-rowhead">{row}</span>
            {cells.map((id) => (
              <ViewButton key={id} id={id} view={view} setView={setView} />
            ))}
          </div>
        ))}
      </div>
      <div className="ts-extra">
        <span className="ts-rowhead">Not a signal</span>
        <button
          type="button"
          aria-pressed={view === "entropy"}
          onClick={() => setView("entropy")}
          style={buttonStyles({ active: view === "entropy", color: TOKENS.textMuted })}
        >
          Where the student was unsure
        </button>
      </div>

      {view === "entropy" ? (
        <p className="ts-mark-key">
          <span><span aria-hidden="true" className="ts-mark-sample" data-mark="uncertain">42</span>Higher uncertainty</span>
        </p>
      ) : (
        <p className="ts-mark-key ts-update-scale">
          <span>− Less likely</span>
          <span>No push</span>
          <span>+ More likely</span>
        </p>
      )}
      <div ref={wrapRef} style={{ position: "relative" }} onMouseLeave={() => setActive(null)}>
        {v.texts.map((b) => (
          <div className="ts-block" key={b.key}>
            <p className="ts-tag">
              {b.tag}
              {view === "rl" && (
                <span className="ts-badge">
                  {signed(rl.advantage, 2)} × every token
                </span>
              )}
            </p>
            <div
              className="ts-text"
              tabIndex={0}
              role="group"
              aria-label={`${b.tag}. Use the arrow keys to read each token's value.`}
              onKeyDown={onKey(b.key, b.tokens.length)}
              onBlur={() => setActive(null)}
            >
              {b.tokens.map((t, i) => (
                <Token
                  key={i}
                  tok={t}
                  index={i}
                  block={b.key}
                  mark={b.uniformMark ?? v.mark(t)}
                  uncertain={view === "entropy"}
                  active={active?.block === b.key && active.index === i}
                  fork={view === "entropy" && t.entropy >= FORK_CUTOFF}
                  mistake={b.tokens === student.tokens && MISTAKE && i >= MISTAKE.start && i < MISTAKE.end}
                  onPick={pick}
                />
              ))}
            </div>
            {b.tokens === student.tokens && MISTAKE && (
              <p className="ts-key">
                The brackets mark the mistake. The farmer sold 14 cows, leaving 28 before he bought five more.
              </p>
            )}
          </div>
        ))}
        {activeTok && (
          <div
            className="ts-tip"
            role="status"
            style={tipPos ? { left: tipPos.left, top: tipPos.top } : { left: 0, top: 0, visibility: "hidden" }}
          >
            <strong>“{show(activeTok.t)}”</strong>
            {tipLines.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </div>
        )}
      </div>

      <p className="ts-legend">{v.legend}</p>
      <p className="ts-hint">Hover or tap a token for its value. Correct answer: {gold}.</p>
    </div>
  );
}
