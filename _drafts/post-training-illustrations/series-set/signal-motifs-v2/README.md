# Learning signal motifs

[Review sheet](overview.jpg)

These four transparent PNGs use the signal colors from [SignalSketch](../../../../src/components/ideas/post-training/SignalSketch.astro#L268). Each motif shows a different kind of feedback through the arrangement of the plant. The colors below are the light and dark theme reference values used in the ImageGen prompts.

| Signal | Reference colors | Illustration and suggested alt text |
| --- | --- | --- |
| Demonstrations | `#2e8b57` and `#6fbf8e` | [An arrow points from a complete green fern sprig to a smaller sprig following its shape.](demonstrations.png) |
| Preferences | `#b7791f` and `#e8b04a` | [Two blossoms grow from one fork, with a check beside the amber blossom.](preferences.png) |
| Scalar rewards | `#8a55c2` and `#b48ad8` | [Three separate violet pods carry individual example scores of 0.2, 0.9, and 0.5.](scalar-rewards.png) |
| Teacher distributions | `#2f6fb8` and `#6aa2e0` | [At two positions on a shoot, sets of three blue leaves show differently weighted next choices.](teacher-distributions.png) |

The images are 1536 × 1024 with transparent backgrounds. The check, score values, and relative probability bars were reviewed at 260 pixels wide on a dark background.

## ImageGen prompts

### demonstrations

The edit references were `../signal-demonstrations.png` and `../hero-building-blocks.png` in that order.

```text
Use case: illustration-story. Rework the original botanical spot motif in reference 1 into a more informative new spot for a technical essay about learning signals. Reference 2 establishes the painted botanical series style. One wide 3:2 isolated illustration, crop goal around 260 pixels wide in an article. Draw matte gouache forms, fine dark hand-inked veins and contours, related jade stems, and clean simple silhouettes. Actual transparent background, no paper field, frames, billowing pigment shadow, backdrop gradients, type, titles or captions. Make the visual cue large, clear, and integrated with the plants; keep the complete marks at least 9% in from all edges. Treat the plant actions as a miniature botanical field-guide vignette, arranged like a compact visual explanation. Demonstrations supply a complete target to learn from. Show a single complete green fern sprig on the left, presented in a narrow open specimen clip, and one smaller green shoot on the right directly reproducing the reference: both have the same distinctive curl and the same three alternating pairs of leaflets. Make this deliberate relationship unmistakable by using a single generous broad curved sea-green arrow between them pointing from the entire specimen on the left to the matching sprig on the right. Place them far enough apart so the whole of each can be seen and so the arrow is easy to recognize. The mature target is saturated sea green #2e8b57; the matching right sprig is bright mint green #6fbf8e. Green is the visual emphasis on both sides, with the clip pale and subdued. Exactly two sprigs, one arrow, no words, one transparent canvas.
```

### preferences

The edit references were `../signal-preferences.png` and `../hero-building-blocks.png` in that order.

```text
Use case: illustration-story. Rework the original botanical spot motif in reference 1 into a more informative new spot for a technical essay about learning signals. Reference 2 establishes the painted botanical series style. One wide 3:2 isolated illustration, crop goal around 260 pixels wide in an article. Draw matte gouache forms, fine dark hand-inked veins and contours, related jade stems, and clean simple silhouettes. Actual transparent background, no paper field, frames, billowing pigment shadow, backdrop gradients, type, titles or captions. Make the visual cue large, clear, and integrated with the plants; keep the complete marks at least 9% in from all edges. Treat the plant actions as a miniature botanical field-guide vignette, arranged like a compact visual explanation. Preferences choose between two candidate responses for the same prompt. Show one sage stem from the bottom center clearly splitting into two distinct stems of equal height and importance, resulting in two comparable five-petaled blossoms side by side. Give the left bloom a muted parchment tone with ochre veins and keep it fully visible. The right bloom is rich amber #e8b04a with deeper ochre #b7791f, and has a single boldly visible small oval ochre selection seal at its stem, with one simple ivory check mark. Place the seal next to the right stem WITH SPACE between it and the fork, so the mark can only be associated with one of the two branches. Both options visible; one deliberate choice. This amber color family dominates the illustration. Two open flowers, no additional flowers, no other letters, numbers, ornaments, check marks or badges.
```

### scalar-rewards

The edit references were `../signal-scalar-reward.png` and `../hero-building-blocks.png` in that order.

```text
Use case: illustration-story. Rework the original botanical spot motif in reference 1 into a more informative new spot for a technical essay about learning signals. Reference 2 establishes the painted botanical series style. One wide 3:2 isolated illustration, crop goal around 260 pixels wide in an article. Draw matte gouache forms, fine dark hand-inked veins and contours, related jade stems, and clean simple silhouettes. Actual transparent background, no paper field, frames, billowing pigment shadow, backdrop gradients, type, titles or captions. Make the visual cue large, clear, and integrated with the plants; keep the complete marks at least 9% in from all edges. Treat the plant actions as a miniature botanical field-guide vignette, arranged like a compact visual explanation. Scalar rewards are one numerical score per attempt. Across one wide compact arrangement, show exactly THREE distinct hanging lantern seed pods of roughly equal SIZE, each on its own visible short loose jade cutting arranged along the same imaginary baseline. Directly beneath each pod attach one large clearly separate pale lilac paper grade tag by a thread, one pod to one tag. Put exactly one large dark-ink number in each tag: left "0.2", middle "0.9", right "0.5". Keep the numeral forms large and perfectly legible, in that order, with no extra numbers or words. Three distinct results with three individual values. Use violet #8a55c2 on the pod veins and ties and lavender #b48ad8 for the tags and blooms; green is a supporting stem color only. The pod silhouettes are all comparable, so it is the separate lavender tags that communicate measured scores. Keep tags well separated. No shared label or arrows. Clear rounded vignette outline in landscape orientation.
```

The following finishing edit used the initial generation as its reference.

```text
Use case: precise-object-edit. Edit the supplied transparent botanical motif, keeping its 3:2 canvas, hand-painted field-guide linework, and one numeric label per plant. Replace the crowded interwoven garden with a restrained composition of EXACTLY three separate thin plant cuttings side by side, clearly detached from one another and evenly spaced, each with no more than two simple washed sage leaves. Each cutting holds one lantern-shaped seed pod, all three similar in size and color, in rich violet gouache based on #8a55c2 and lighter shades of #b48ad8 outlined with dark violet ink and leaf-like veins. Directly below each pod, visibly tied to that pod by a short violet thread, hangs one big pale lavender score tag. Preserve the three large legible values EXACTLY "0.2", "0.9", "0.5" left to right in dark readable ink on the tags and leave no other text. Match the original ink and paper-grain detail inside the paint. Violet is decisively the main color, with subdued sage just on the stems and leaves. True transparent surround and open air between the cuttings, comfortable clear margins on all sides, no filigree, background flowers, filler leaves, orange pods, checkerboard, or shadow.
```

### teacher-distributions

The edit references were `../signal-teacher-distributions.png` and `../hero-building-blocks.png` in that order.

```text
Use case: illustration-story. Rework the original botanical spot motif in reference 1 into a more informative new spot for a technical essay about learning signals. Reference 2 establishes the painted botanical series style. One wide 3:2 isolated illustration, crop goal around 260 pixels wide in an article. Draw matte gouache forms, fine dark hand-inked veins and contours, related jade stems, and clean simple silhouettes. Actual transparent background, no paper field, frames, billowing pigment shadow, backdrop gradients, type, titles or captions. Make the visual cue large, clear, and integrated with the plants; keep the complete marks at least 9% in from all edges. Treat the plant actions as a miniature botanical field-guide vignette, arranged like a compact visual explanation. Teacher distributions supply a weighted set of possible NEXT tokens at EACH position. Draw a simple thin horizontal student shoot with exactly two regularly spaced, plainly visible dark-blue round stem joints. Above each joint place its own compact, readable vertical group of exactly three alternative little botanical leaf silhouettes, laid out like a botanical field guide margin study. A thin stalk connector above each joint leads up to its own group. Each leaf silhouette is drawn at a similar scale and has one bold short horizontal blue probability bar immediately to its right, like a leaf sample with a painted mark. The two groups are separated by clean air so they read as two snapshots along the same stem. The first trio has long, medium, short bars from top to bottom; the second trio has short, long, medium bars. Do not use letters, numbers, axes, graphs bounding boxes, frames, metallic color, or multiple different branches. The bar lengths visibly differ. Use blue #2f6fb8 and #6aa2e0 for candidate leaves, dots and bars, with the main stem a very muted teal. Navy outlines and a plain clear alpha surround. Keep the arrangement sparse, botanical in detail, and precise about the two triplets.
```

The following finishing edit used the initial generation as its reference.

```text
Use case: precise-object-edit. Edit this transparent botanical spot illustration with exactly one local change. The large yellow flower at the far left should be a modest opening blue flower with a teal calyx, about two-thirds of its current height, with velvety denim-blue and pale cornflower petal tones #2f6fb8 and #6aa2e0. It connects to the existing stem and is secondary to the two weighted groups above the two joints. Leave the rest of the image unchanged, specifically the exact placement of the two stem joints and their connectors, both groups of three candidate leaves, all six original blue bars and their different lengths, and the stem running horizontally to the right. Preserve original 3:2 canvas, clear margins, botanical hand-inked character, and true transparent background. No additional changes, letters, words, numbers, axes or panels.
```
