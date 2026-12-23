# Handoff: misalignment mechanisms table and explorer ideas

Status as of 2026-11-29. This is exploratory work. Nothing here is merged into `post-training`, and the article has since gone in its own direction (see "Relation to the current article"). Read this before picking up any of the threads below. Treat the findings as inputs for the author to weigh, not as decisions.

## Constraints from the author

- Don't read `src/content/ideas/2026/post-training-misalignment/`. That is the older part-2 draft, which the author asked to keep unread for now. The live draft is `src/content/ideas/2026/post-training-misalignment-sources/`.
- Register for articles: matter-of-fact and piecewise, organized by the underlying process, with evidence strength marked and alternatives given room. No hooks, quips, cold opens or "angles". Treat striking results such as emergent misalignment as cases an account has to explain, not as the frame.
- Commits carry no Co-Authored-By or other attribution trailer. Commit only work from your own session. The main tree has uncommitted author edits and untracked files, so leave them alone.
- The author prefers figures to code snippets in posts.

## Where things are

| What | Where |
|---|---|
| Live article draft | `src/content/ideas/2026/post-training-misalignment-sources/index.mdx` and `references.bib`, on branch `post-training`. Two earlier versions are kept untracked beside it as `index.eras-b13d95a.mdx.txt` and `index.gdm-ac4d892.mdx.txt`. |
| Post-training explorer ("map") | `src/explorers/post-training/index.html`: one self-contained HTML/JS/SVG file, served at `/ideas/2026/post-training-map/` |
| Mechanisms working doc (the main source) | `docs/misalignment-mechanisms.md` on branch `mechanisms-table`, worktree `.claude/worktrees/mechanisms`. About 720 lines: per-row tables, failure assignment, counts, disagreements and new cite keys. |
| Mechanisms grid page | `docs/misalignment-mechanisms.html` and `.png` on the same branch. Serve it with `cd .claude/worktrees/mechanisms/docs && python3 -m http.server 4333`, then open `/misalignment-mechanisms.html`. Hover a cell for its reasoning; click to pin. |
| Grid generator | `.claude/worktrees/mechanisms/docs/mechanisms-build/`. **Uncommitted**; copied from a scratch directory that gets wiped. `data.py` holds every row, grade, finding and cite. `build.py` reads the explorer's NODES and writes both the `.md` and the `.html`. `stats.py` gives counts, `shot.mjs` a Playwright screenshot. Paths inside are absolute to the worktree. |
| Workflow that filled the table | `~/.claude/projects/-Users-tylercrosse-dev-personal-site/ac136d89-1c19-4a5f-86e4-fb54c418a3a0/workflows/scripts/misalignment-mechanism-table-wf_ef6fdde9-563.js`: six row agents, then a critic, then a writer |
| Bake-off variant A (superseded) | branch `worktree-agent-afe1c1f7ae8753209` (a65cf88), worktree `.claude/worktrees/agent-afe1c1f7ae8753209`, possibly still serving on :4331. Fail lens redrawn as a matrix with a "group rows by mechanism / era / source" control. |
| Bake-off variant B (superseded) | branch `worktree-agent-ac99998f29000a351` (24d3394), worktree `.claude/worktrees/agent-ac99998f29000a351`, possibly on :4332. Matrix plus a separate `failtime` lens, "How misalignment unfolded". |

## How we got here

1. The explorer has six lenses: flow, grid, gran, time, pipes and fail. The `fail` lens ("Where misalignment enters") draws 15 FAILURES, each with `enters: [part, evidence, finding, cite]`. Two problems turned up:
   - **Leak into other lenses.** `FAIL_EFFECTS` is merged into every part's `effects` (around line 1191, `byId[id].effects`). About 17 parts' "Effects on the model" panels therefore carry misalignment content even in the flow and grid lenses, and some of it is duplicated. This is still unfixed on `post-training`.
   - **The fail lens itself** is good for tracing one item but turns into a hairball as an overview. Its row order means nothing, it has no place for failures that don't enter through a part, and its column position wrongly suggests failures happen "after the update rule".
2. The information-architecture principle we settled on: keep one map with several lenses. A lens has to arrange the existing nodes, or attach new things to them. Panels show content for the current lens plus links to the other lenses. Time and narrative axes belong in articles, which take readers on tours through the map using ScrollyMap and MapStep.
3. We ran a bake-off of two matrix redesigns of the fail lens (variants A and B). The author's verdict was that neither showed real patterns. Which parts got marks reflected which experiments papers happened to run (SFT is cheap, so it collects marks), not anything structural about misalignment.
4. We redesigned with mechanisms first, which produced the table on `mechanisms-table`.

## Method of the mechanisms table

- **Rows** are six mechanisms, each stated as a structural condition in properties the explorer already records: whose text a method learns from, who produces labels, learned versus program scorer, signal family, on- or off-policy, and objective type (maximize a score or match a target).
- **Columns** are the explorer's 43 parts: sources, data shapes, scorers, signal families and update methods.
- **Exposure** (the cell fill) follows from the condition by construction, using the same rule for every part. It is graded strong, weak or none. It is reasoning, not evidence.
- **Evidence** (the cell mark) is a separate annotation:
  - **studied**: a controlled study shows the failure through this part, or varies the part.
  - **production**: a lab attributes the behavior in its own models to this part.
  - **stated**: a lab gives this part's risk as the reason for a design choice.
  - **indirect**: evidence reaches this part only through a neighbouring part, or comes from a study that used the part without varying it.
  - **unstudied**: the part is exposed and no finding covers it.

  Separating evidence from exposure is what removed the research-attention artifact. Unstudied combinations now show as gaps instead of disappearing.
- Grading rules for families and sources, and the rule for counting a finding that supports several rows, are in the working doc under "Defaults chosen".

The six mechanisms, in plain terms:

| Mechanism | Idea | Example failures |
|---|---|---|
| Pressure on a proxy | Training maximizes a score that stands in for the goal; enough pressure finds ways to score without doing the thing | reward model overoptimization, test special-casing, misleading evaluators |
| Rater bias | Signal comes from judgments by people or models, and their tilts get learned | sycophancy, length bias |
| Narrowing the distribution | The update target is more concentrated than what the model should cover | mode collapse, miscalibration |
| Character inference | Raising a whole response's probability also teaches "what kind of author writes this" | emergent misalignment, reward hacking that generalizes |
| Surface-only change | Safety training reaches only the states it visits (for example refusal openings); the capability stays | shallow safety, easy removal by fine-tuning |
| Training-process awareness | The model infers it is being trained or tested and conditions its behavior on that | alignment faking, evaluation awareness |

## Findings

Confidence notes follow the working doc: the row-level picture seems fairly robust, while cell grades are agent reasoning and provisional.

1. **Proxy, rater and process are distinct causes.** Each row is shaded in some parts and empty in others, and the shading is partly opposite between them:
   - The RL update rules are strong for proxy and process but weak for rater.
   - DPO-family methods are strong for proxy and rater but absent for process, since no scored on-policy loop exists.
   - The program verifier is strong for proxy and absent for rater.

   The practical reading is that a method switch trades one mechanism for another. Moving from human-judged rewards to verifiable rewards removes rater bias but keeps proxy pressure, so test special-casing replaces flattery. Moving from online RL to DPO removes the on-policy selection that process awareness needs but keeps rater bias.
2. **Only some mechanisms single out parts of the pipeline.** A row is concentrated in some parts only when its condition includes an objective-type or scorer-type ingredient. This is the critic's refinement of an earlier "optimization-side vs model-side" framing. Character inference (40 of 43 parts exposed) and surface-only change (43 of 43) shade nearly everything. Their deciding variables are framing and context, the model's prior, whether training uses the model's own samples, how many response states get gradient, and whether teacher and student share initialization. None of those is a property of a part. Process awareness is model-side but stays concentrated because it borrows an optimization ingredient: a scorer's verdict on the model's own text.
3. **This independently matches the article's inherited-versus-rewarded split.** The mechanisms you can state in pipeline terms are produced by optimization. The ones you can't state that way depend on what the model already is.
4. **Emergent misalignment does not look tied to a method.** Every policy-gradient rule is graded the same for character inference. The one part-level difference (contrastive preference updates weaker, KTO strong) rests on a single 2026 preprint (`puri2026compression`). Together with EM appearing through both SFT and RL, and inoculation prompting changing the outcome with the algorithm held fixed, this suggests framing matters more than the update rule.
5. **Compound failures.** Several known failures need more than one mechanism in sequence:
   - **Reward hacking that generalizes:** proxy (the hack), then character (spread to broad misalignment), then process (spread to faking).
   - **Mode collapse:** rater typicality bias, sharpened by narrowing.
   - **Length bias:** label bias (rater), amplified past the label rate (proxy).

   A fix at one step leaves the others in place.
6. **Failures without a core home.** Hallucination is partial in proxy, rater and narrowing, and core in none. Over-refusal and obfuscated reasoning have no core row either. Subliminal transfer has only a provisional home. The row agents proposed four more mechanisms:
   - **authored-text inheritance:** `wei2023sycophancy`, `gudibande2023false`, `gekhman2024knowledge`
   - **data mix and coverage:** `bianchi2023safety`, `touvron2023llama2`, `song2025hallucination`
   - **scorer reads the reasoning:** `baker2025monitoring`, `drori2025output`
   - **shared initialization:** `cloud2025subliminal`
7. **The evidence trails practice by about an era.** Studied and production marks cluster on `f-pref`, `f-reward` and `m-dpo` (5 rows each), then `d-pairs` (4 rows). Ten parts are exposed in all six rows with no studied or production mark in any: human experts, the model itself, teacher models, revisions, the process reward model, rejection sampling, online DPO, REINFORCE, GSPO and CISPO. The few direct comparisons are single studies, several of them preprints, and they point different ways by mechanism: DPO vs SFT (`puri2026compression`), GRPO vs SFT (`jorgenvag2026rl`), and best-of-n vs PPO (`kirk2023diversity`, `sharma2023sycophancy`). Whether the choice of update rule matters for misalignment is mostly open.
8. **Narrowing may not be a separate mechanism.** Its strong band nearly copies proxy's, and what it explains (lost diversity, miscalibration) is arguably a cost to capability or calibration rather than misalignment.

## Relation to the current article

Since this work, the article has been rebuilt on an era spine and sorts behavior into "inherited" and "rewarded". Recent commits on `post-training`: 7a57275, 5ac540a, a8abfaa. Its current sections are:
- What pretraining supplies (with "Writing about AI")
- Era 1, with sycophancy, shallow safety and over-refusal, and "How deep does post-training go?"
- Era 2
- Era 3
- Generalization results any account has to explain
- How the defenses line up against the two sources
- What isn't understood

Read the current draft before suggesting anything. These are candidate uses, for the author to accept or reject:
- Finding 1 could support "How the defenses line up", as a short table of what each method switch removes and keeps.
- Findings 3 and 4 fit "Generalization results": framing rather than the algorithm as the deciding variable, with inoculation prompting as the controlled case.
- Finding 5 (compound failures) could help in the era sections, where a failure's parts appear in different eras.
- Finding 7 is a candidate for "What isn't understood".
- Finding 6 gives a checklist of failures the article's sorting should be able to place.

## Explorer implications (undecided)

- The parts are the right unit for proxy and rater, and probably process. They are the wrong unit for character and surface-only change, whose drivers would need annotations on a run or the model, not exposure grades on parts. A narrower change than either bake-off variant: annotate proxy and rater exposure, with evidence marks, on the existing parts flow, and leave the generalization story to the article.
- Independently of that choice, fix the `FAIL_EFFECTS` leak so misalignment content appears only in the misalignment lens or behind a link from other panels.
- Other ideas raised but not started: misalignment entries in the TRY prompts list, and doorway links between lenses.

## Open decisions for the author

1. Should the near-universal rows (character, surface-only change) stay as rows, or become a banner or annotation, with their drivers explained in the article?
2. Should the four proposed rows be added (authored-text inheritance, data mix, scorer reads the reasoning, shared initialization)?
3. Does narrowing count as misalignment or as a capability and calibration cost? Is evaluation awareness a failure, or a measurement hazard?
4. Grading choices, listed under "Unresolved disagreements" in the working doc:
   - the family rule (own signal type with a floor at weak, versus the maximum over members)
   - the DPO family under proxy
   - single versus iterated rejection sampling
   - `openai2025sycophancy` counted only under rater
   - rater `src-self` graded strong
5. What to do with the bake-off branches: they're probably superseded.

## Loose ends

- **Cite-key mismatches** between the explorer and the article bib. The explorer has `greenblatt2024faking` and `sheshadri2025faking`; the bib has `greenblatt2024alignmentfaking` and `sheshadri2025fakealignment`. The working doc also lists 14 cite keys that are new to the explorer and need CITE or CITE_URL entries if their findings are used.
- **`sheshadri2025fakealignment`** in the article bib still has `author = {Sheshadri, Abhay and others}`, so the full author list needs filling in. Run `pnpm check:references` afterwards.
- **Not re-verified:** the numbers attributed to Hosking, Panickssery, Xiao, Lin (URIAL), Lee, Jain and Schoen in the working doc are as the row agents reported them. Check them before using.
- **Explorer step baseline:** run `PLAYWRIGHT_PORT=4399 pnpm exec playwright test e2e/explorer-steps.spec.ts` against `e2e/baselines/explorer-steps.json`, which covers 52 steps. On a slow network the test fails because Google Fonts takes longer to load than the explorer's 1.5-second Inter timeout; the unmodified file fails too. Rerun it on a normal network before merging any explorer change.
- **Cleanup:** the bake-off servers on :4331 and :4332 may still be running. Five agent worktrees exist under `.claude/worktrees/`. Remove only the ones from this work (`agent-afe1c1f7ae8753209`, `agent-ac99998f29000a351`, `mechanisms`) and only after asking the author. `agent-a1ece26e40b61c7a0` and `agent-ad9e4b7e6f8bf41b7` belong to other work.

## Suggested starting points

- **To dig into the mechanisms:** read `docs/misalignment-mechanisms.md` on `mechanisms-table`, starting with the Summary, then "Failure-to-mechanism assignment" and "Pattern check". Edit `mechanisms-build/data.py` and rerun `python3 build.py` to regenerate the doc and the grid together.
- **To feed the article:** read the current draft first, then propose specific additions tied to its sections. Don't restructure it.
- **To change the explorer:** start from the `post-training` branch, not the bake-off branches, and settle decision 1 with the author first.
