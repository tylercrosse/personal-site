import { useEffect, useId, useState } from "react";
import { TOKENS, TYPO, buttonStyles } from "../attack-selection/vizTheme";
import { useMeasuredWidth } from "../attack-selection/chartKit";

// Expected score for answering versus saying "I don't know", as a function of
// the model's confidence p that its answer is right. Pure arithmetic, no data:
// a right answer scores +1, a wrong one −k, "I don't know" 0, so answering
// scores p − k(1 − p) = (1 + k)p − k and beats abstaining when p > k / (1 + k).
//
// Kalai et al. 2025 (§4.2) set the penalty to t / (1 − t), which puts the
// break-even at p = t. Their list of examples prints "t = 0.75 (penalty 2)",
// but t / (1 − t) at 0.75 is 3; this figure uses the formula (k = 3), whose
// break-even is 0.75 as they intend. A penalty of 2 would break even at 2/3.
//
// Deliberately not named *Figure: remarkCrossRefs counts any component whose
// name ends in "Figure", and GraderPayoffFigure.astro already wraps this one.

const SCHEMES = [
  { id: "binary", label: "Binary", name: "Binary grading", legend: "binary grading", k: 0 },
  { id: "arte", label: "ART·E", name: "ART·E's grader", legend: "ART·E's grader", k: 1 },
  { id: "t75", label: "t = 0.75", name: "t = 0.75 grader", legend: "t = 0.75 grader", k: 3 },
  { id: "t90", label: "t = 0.9", name: "t = 0.9 grader", legend: "t = 0.9 grader", k: 9 },
];
const BY_ID = Object.fromEntries(SCHEMES.map((s) => [s.id, s]));

const answer = (k, p) => (1 + k) * p - k;
const breakEven = (k) => k / (1 + k);

// Binary's direct label sits above its line here, right of the band label.
const BIN_LABEL_P = 0.7;

const Y_MIN = -2;
const Y_MAX = 1;

const ANSWER = "var(--blue)";
const INK = "rgb(var(--gray-dark))";
const LOSS = TOKENS.orange;
const SURFACE = TOKENS.panelBg;
const GRID = "color-mix(in srgb, rgb(var(--gray-dark)) 12%, transparent)";

// Typographic minus, trailing zeros trimmed: −0.4, 0.75, 1.
const num = (v, d = 2) => {
  const r = Math.round(v * 10 ** d) / 10 ** d;
  const s = String(Math.abs(r));
  return r < 0 ? `−${s}` : s;
};
const signed = (v) => (v > 0 ? `+${num(v)}` : num(v));
const px = (v) => Math.round(v * 100) / 100;

// "2p − 1", "p", "10p − 9".
const formula = (k) => (k === 0 ? "p" : `${1 + k}p − ${k}`);

function ruleText(s) {
  const wrong = s.k === 0 ? "0" : `−${s.k}`;
  const head = `Right +1, wrong ${wrong}, “I don't know” 0. Answering scores ${formula(s.k)} on average.`;
  if (s.k === 0) return `${head} It beats abstaining at any p above 0, so guessing always pays.`;
  return `${head} It beats abstaining only when p > ${num(breakEven(s.k))}.`;
}

function readoutText(s, p) {
  const a = answer(s.k, p);
  const verdict =
    Math.abs(a) < 1e-9 ? "the two tie" : a > 0 ? "answering is better" : "saying “I don't know” is better";
  return `At p = ${num(p)}, answering scores ${signed(a)} on average and “I don't know” scores 0, so ${verdict}.`;
}

const HINT = "Hover the chart, or focus it and use the arrow keys, to read the expected score at any confidence.";

const CSS = `
  .gp-widget {
    color: ${INK};
    font-family: ${TYPO.body};
    background: ${TOKENS.panelBg};
    border: 1px solid ${TOKENS.border};
    border-radius: 8px;
    padding: 16px;
    text-align: left;
  }
  .gp-controls {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
    margin: 0 0 10px;
  }
  .gp-controls button { width: 100%; flex-direction: column; line-height: 1.2; gap: 1px; }
  .gp-controls button:disabled { cursor: default; }
  .gp-sub { font-family: ${TYPO.mono}; font-size: 11.5px; font-weight: 400; color: ${TOKENS.textMuted}; }
  .gp-rule { font-size: 14.5px; line-height: 1.5; margin: 0 0 10px; min-height: 3em; }
  .gp-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin: 0 0 6px;
    padding: 0;
    list-style: none;
    font-size: 12.5px;
    color: ${TOKENS.textMuted};
  }
  .gp-legend li { display: inline-flex; align-items: center; gap: 6px; margin: 0; }
  .gp-legend svg { flex: none; }
  .gp-chart { display: block; width: 100%; height: auto; overflow: visible; border-radius: 4px; outline: none; touch-action: pan-y; }
  .gp-loss { fill: color-mix(in srgb, ${LOSS} 13%, transparent); }
  [data-effective-theme="dark"] .gp-loss { fill: color-mix(in srgb, ${LOSS} 11%, transparent); }
  .gp-chart:focus-visible { box-shadow: ${TOKENS.focus}; }
  .gp-readout { font-size: 13.5px; line-height: 1.45; color: ${TOKENS.textMuted}; margin: 6px 0 0; min-height: 2.9em; }
  .gp-table { margin: 10px 0 0; font-size: 13.5px; }
  .gp-table summary { cursor: pointer; color: ${TOKENS.textMuted}; }
  .gp-table table { width: 100%; border-collapse: collapse; margin: 8px 0 0; font-variant-numeric: tabular-nums; }
  .gp-table th, .gp-table td { text-align: left; padding: 4px 6px; border-bottom: 1px solid ${TOKENS.border}; vertical-align: top; }
  .gp-table th { font-weight: 600; }
  .gp-table th[scope="row"] { white-space: nowrap; }
  .gp-table td:not(:first-child) { font-family: ${TYPO.mono}; font-size: 12.5px; }
  .gp-table caption { caption-side: bottom; text-align: left; color: ${TOKENS.textMuted}; font-size: 12.5px; padding-top: 6px; }
  @media (max-width: 480px) {
    .gp-widget { padding: 12px; }
    .gp-controls { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .gp-rule { font-size: 14px; min-height: 4.5em; }
    .gp-readout { min-height: 4.35em; }
    .gp-table th, .gp-table td { padding: 4px 3px; }
  }
`;

function LineKey({ color, dashed = false }) {
  return (
    <svg width="22" height="10" aria-hidden="true">
      <line x1="1" x2="21" y1="5" y2="5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeDasharray={dashed ? "4 4" : undefined} />
    </svg>
  );
}

function Swatch() {
  return (
    <svg width="14" height="12" aria-hidden="true">
      <rect className="gp-loss" x="0" y="0" width="14" height="12" rx="2" />
    </svg>
  );
}

export default function GraderPayoff() {
  const [schemeId, setSchemeId] = useState("arte");
  const [hoverP, setHoverP] = useState(null);
  const [ready, setReady] = useState(false);
  const [ref, measured] = useMeasuredWidth(480);
  const readoutId = useId();
  useEffect(() => setReady(true), []);

  const s = BY_ID[schemeId];
  const t = breakEven(s.k);
  const width = Math.max(280, measured);
  const narrow = width < 440;
  const height = Math.round(Math.min(360, Math.max(250, width * 0.56)));
  const padL = 34;
  const padR = 12;
  const padT = 10;
  const padB = 40;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const x = (p) => px(padL + p * innerW);
  const y = (v) => px(padT + ((Y_MAX - v) / (Y_MAX - Y_MIN)) * innerH);
  const bottom = padT + innerH;

  // The answering line, clipped to the plotted range: steep penalties enter
  // from the bottom edge instead of p = 0.
  const lineFor = (k) => {
    const p0 = answer(k, 0) < Y_MIN ? (Y_MIN + k) / (1 + k) : 0;
    return { p0, d: `M${x(p0)} ${y(answer(k, p0))} L${x(1)} ${y(1)}` };
  };
  const sel = lineFor(s.k);
  // Where a steep line enters from the bottom edge, say where it would reach
  // at p = 0: left of the entry point if the note (~82px) fits there, else
  // right of it, below the rising line.
  const offLeft = x(sel.p0) - 6 - 82 >= padL + 4;
  const showGhost = s.k !== 0;

  const xTickVals = narrow ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1];
  // Regular ticks give way to the break-even label when they'd collide.
  const xTicks = xTickVals.filter((v) => s.k === 0 || Math.abs(v - t) > (narrow ? 0.09 : 0.06) || v === 1);
  const yTicks = [1, 0, -1, -2];

  // Direct label for the selected answering line: half way down its visible
  // drop below 0, set below and to the right (clear of a rising line and of
  // the "I don't know" label above it).
  const selLabelY = s.k === 0 ? null : Math.max(answer(s.k, 0), Y_MIN + 0.2) / 2;
  const selLabelP = selLabelY === null ? null : (selLabelY + s.k) / (1 + s.k);
  // If that would run across the break-even line (steep k), flip it above
  // and to the left, where a steep line leaves room.
  const selLabelFlip = selLabelP !== null && x(selLabelP) + 8 + s.label.length * 7.5 > x(t) - 4;

  const pFromEvent = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const ux = ((e.clientX - box.left) / box.width) * width;
    return Math.min(1, Math.max(0, (ux - padL) / innerW));
  };
  const onKeyDown = (e) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const cur = hoverP ?? t;
    let next = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = cur + step;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = cur - step;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 1;
    else if (e.key === "Escape") return setHoverP(null);
    if (next === null) return;
    e.preventDefault();
    setHoverP(Math.round(Math.min(1, Math.max(0, next)) * 100) / 100);
  };

  const hp = hoverP;
  const ha = hp === null ? null : answer(s.k, hp);

  return (
    <div className="gp-widget">
      <style>{CSS}</style>

      <div className="gp-controls" role="group" aria-label="Grading scheme">
        {SCHEMES.map((o) => (
          <button
            key={o.id}
            type="button"
            disabled={!ready}
            aria-pressed={schemeId === o.id}
            onClick={() => setSchemeId(o.id)}
            style={buttonStyles({ active: schemeId === o.id })}
          >
            <span>{o.label}</span>
            <span className="gp-sub">wrong {o.k === 0 ? "0" : `−${o.k}`}</span>
          </button>
        ))}
      </div>

      <p className="gp-rule" aria-live="polite">
        <strong>{s.name}.</strong> {ruleText(s)}
      </p>

      <ul className="gp-legend">
        <li>
          <LineKey color={ANSWER} />
          Answer ({s.legend})
        </li>
        {showGhost && (
          <li>
            <LineKey color={TOKENS.textMuted} dashed />
            Answer (binary grading)
          </li>
        )}
        <li>
          <LineKey color={INK} />
          Say “I don't know”
        </li>
        {s.k > 0 && (
          <li>
            <Swatch />
            Guessing loses
          </li>
        )}
      </ul>

      <div ref={ref}>
        <svg
          className="gp-chart"
          viewBox={`0 0 ${width} ${height}`}
          role="slider"
          tabIndex={ready ? 0 : -1}
          aria-label="Confidence p"
          aria-valuemin={0}
          aria-valuemax={1}
          aria-valuenow={hp ?? t}
          aria-valuetext={readoutText(s, hp ?? t)}
          aria-describedby={readoutId}
          onPointerMove={(e) => setHoverP(Math.round(pFromEvent(e) * 100) / 100)}
          onPointerLeave={() => setHoverP(null)}
          onKeyDown={onKeyDown}
          onBlur={() => setHoverP(null)}
          style={{ fontFamily: TYPO.body }}
        >
          {/* where guessing loses: confidence below break-even */}
          {s.k > 0 && (
            <g>
              <rect className="gp-loss" x={x(0)} y={padT} width={px(x(t) - x(0))} height={innerH} />
              <line x1={x(t)} x2={x(t)} y1={padT} y2={bottom} stroke={`color-mix(in srgb, ${LOSS} 55%, transparent)`} strokeWidth="1" />
              <text x={x(0) + 8} y={padT + 18} fill={INK} fontSize="13" fontWeight="600">
                Guessing loses
              </text>
              <text x={x(0) + 8} y={padT + 34} fill={TOKENS.textMuted} fontSize="12.5">
                p below {num(t)}
              </text>
            </g>
          )}

          {/* grid and ticks: solid hairlines */}
          {yTicks.map((v) => (
            <g key={`y${v}`}>
              {v !== 0 && <line x1={padL} x2={padL + innerW} y1={y(v)} y2={y(v)} stroke={GRID} strokeWidth="1" />}
              <text x={padL - 7} y={y(v) + 4} textAnchor="end" fill={TOKENS.textMuted} fontSize="12" style={{ fontVariantNumeric: "tabular-nums" }}>
                {v > 0 ? `+${v}` : num(v)}
              </text>
            </g>
          ))}
          <line x1={padL} x2={padL} y1={padT} y2={bottom} stroke={GRID} strokeWidth="1" />
          {xTicks.map((v) => (
            <text
              key={`x${v}`}
              x={x(v)}
              y={bottom + 16}
              textAnchor={v === 0 ? "start" : v === 1 ? "end" : "middle"}
              fill={TOKENS.textMuted}
              fontSize="12"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              {num(v)}
            </text>
          ))}
          <text x={padL + innerW / 2} y={height - 4} textAnchor="middle" fill={TOKENS.textMuted} fontSize="12.5">
            Confidence the answer is right (p)
          </text>
          <text transform={`translate(11 ${padT + innerH / 2}) rotate(-90)`} textAnchor="middle" fill={TOKENS.textMuted} fontSize="12.5">
            Expected score
          </text>

          {/* binary grading as a reference under the other schemes */}
          {showGhost && (
            <g>
              <path d={lineFor(0).d} fill="none" stroke={TOKENS.textMuted} strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />
              <text x={x(BIN_LABEL_P) - 6} y={y(BIN_LABEL_P) - 8} textAnchor="end" fill={TOKENS.textMuted} fontSize="12.5">
                Binary
              </text>
            </g>
          )}

          {/* "I don't know" scores 0 at every confidence */}
          <line x1={padL} x2={padL + innerW} y1={y(0)} y2={y(0)} stroke={INK} strokeWidth="2" />
          <text x={x(0) + 8} y={y(0) + 17} fill={INK} fontSize="12.5">
            “I don't know”
          </text>

          {/* answering under the selected scheme */}
          <path d={sel.d} fill="none" stroke={ANSWER} strokeWidth="2.5" strokeLinecap="round" />
          {s.k === 0 ? (
            <g>
              <text x={x(BIN_LABEL_P) - 6} y={y(BIN_LABEL_P) - 8} textAnchor="end" fill={INK} fontSize="12.5" fontWeight="600">
                Binary
              </text>
              <text x={x(0.5)} y={y(-0.9)} textAnchor="middle" fill={INK} fontSize="13" fontWeight="600">
                No break-even
              </text>
              <text x={x(0.5)} y={y(-0.9) + 17} textAnchor="middle" fill={TOKENS.textMuted} fontSize="12.5">
                A guess never scores below 0
              </text>
            </g>
          ) : (
            <text
              x={selLabelFlip ? x(selLabelP) - 8 : x(selLabelP) + 8}
              y={selLabelFlip ? y(selLabelY) : y(selLabelY) + 16}
              textAnchor={selLabelFlip ? "end" : "start"}
              fill={INK}
              fontSize="12.5"
              fontWeight="600"
            >
              {s.label}
            </text>
          )}
          {sel.p0 > 0 && (
            <text
              x={offLeft ? x(sel.p0) - 6 : x(sel.p0) + 18}
              y={bottom - 6}
              textAnchor={offLeft ? "end" : "start"}
              fill={TOKENS.textMuted}
              fontSize="12"
            >
              ↓ {num(answer(s.k, 0))} at p = 0
            </text>
          )}

          {/* break-even point */}
          {s.k > 0 && (
            <g>
              <circle cx={x(t)} cy={y(0)} r="5" fill={INK} stroke={SURFACE} strokeWidth="2" />
              <text x={x(t)} y={bottom + 16} textAnchor={t >= 0.9 && narrow ? "end" : "middle"} fill={INK} fontSize="12" fontWeight="700">
                {num(t)}
              </text>
            </g>
          )}

          {/* crosshair */}
          {hp !== null && (
            <g pointerEvents="none">
              <line x1={x(hp)} x2={x(hp)} y1={padT} y2={bottom} stroke={TOKENS.borderStrong} strokeWidth="1" />
              <circle cx={x(hp)} cy={y(0)} r="4.5" fill={INK} stroke={SURFACE} strokeWidth="2" />
              {ha >= Y_MIN && <circle cx={x(hp)} cy={y(ha)} r="5" fill={ANSWER} stroke={SURFACE} strokeWidth="2" />}
            </g>
          )}

          {/* hit area */}
          <rect x={padL} y={padT} width={innerW} height={innerH} fill="transparent" />
        </svg>
      </div>

      <p className="gp-readout" id={readoutId} aria-live="polite">
        {hp === null ? HINT : readoutText(s, hp)}
      </p>

      <details className="gp-table">
        <summary>All four graders as a table</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Grader</th>
              <th scope="col">Wrong answer</th>
              <th scope="col">Answering scores</th>
              <th scope="col">Answer when</th>
            </tr>
          </thead>
          <tbody>
            {SCHEMES.map((o) => (
              <tr key={o.id}>
                <th scope="row">{o.label}</th>
                <td>{o.k === 0 ? "0" : `−${o.k}`}</td>
                <td>{formula(o.k)}</td>
                <td>{o.k === 0 ? "p > 0 (always)" : `p > ${num(breakEven(o.k))}`}</td>
              </tr>
            ))}
          </tbody>
          <caption>
            Every grader scores a right answer +1 and “I don't know” 0. With a wrong answer costing k, answering scores
            (1 + k)p − k and breaks even at p = k/(1 + k).
          </caption>
        </table>
      </details>
    </div>
  );
}
