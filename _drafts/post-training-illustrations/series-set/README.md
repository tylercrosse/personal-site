# Botanical illustrations for the post-training series

[Review sheet](overview.jpg) · [ImageGen prompts](#imagegen-prompts)

The twelve raster originals were generated with built-in ImageGen. The heroes are 1672 × 941. The four signal motifs are 1254 × 1254 with transparency. The five plant specimens are 1536 × 1024 with transparency.

## Heroes

| Post | Illustration | Suggested alt text |
| --- | --- | --- |
| Series index | [Branching rootstock](hero-series-index.png) | A branching rootstock on pale paper sends up a curled fern, teal leaves, flowers, and a golden seed pod. |
| The building blocks of post-training | [Daylit understory](hero-building-blocks.png) | Ferns, teal leaves, pale blossoms, and golden seed pods grow through one another in a sunlit understory. |
| Where misaligned behavior comes from | [Masked understory](hero-misalignment.png) | A golden smiling mask held by vines stands out against dark leaves, curled ferns, and watchful eyes. |

The misalignment hero was checked at 320 × 240. Its mask and the central fern remain visible in a centered 4:3 crop.

## Learning signals

The [revised learning signal motifs](signal-motifs-v2/overview.jpg) match the article’s signal colors and show the form of feedback each signal supplies. The [revised asset index](signal-motifs-v2/README.md) has the PNGs and prompts.

These can sit alongside the four signal examples in “Methods, sorted by what the model learns from.” Add the signal names in the article text.

| Signal | Motif |
| --- | --- |
| Demonstrations | [A smaller fern follows the shape of a mature one](signal-demonstrations.png) |
| Preferences | [Two open flowers, with a tie on the selected stem](signal-preferences.png) |
| Scalar rewards | [One seed pod with one score tag](signal-scalar-reward.png) |
| Teacher distributions | [One seed head with three differently sized tufts](signal-teacher-distributions.png) |

## Plant specimens

Use the unmasked specimen in “What pretraining supplies.” The next two can sit together in Era 1. Use the final two where Eras 2 and 3 introduce their respective scoring setups.

| Stage or setting | Specimen |
| --- | --- |
| Pretrained | [Tendrils with an open space where a face could go](specimen-pretrained.png) |
| After demonstrations | [Pale leaf bracts form a face](specimen-demonstrations.png) |
| Preference-based reinforcement learning | [The formed ochre seed-husk mask](specimen-preference-rl.png) |
| Reasoning with verifiable rewards | [The same plant with a gauge that checks one pod](specimen-verifiable-reward.png) |
| Long-horizon tasks | [A runner passes through supports to a marked final bloom](specimen-long-horizon.png) |

## Adding another illustration

Use the [daylit hero](hero-building-blocks.png) for palette and line treatment, the [signal study](references/signal-study.png) for the scale and simplicity of the motifs, and the [unmasked specimen](specimen-pretrained.png) as the first reference for each new creature variant. Reference the [misalignment hero](hero-misalignment.png) for the mask. The curled fern, split teal leaves, three seed eyes, ivory flower, and paired tendrils identify the creature across views. Make one local change per edit and check the result beside the unmasked specimen. Keep spot illustrations on a transparent canvas.

## ImageGen prompts

### `hero-series-index.png`

Image references in prompt order `../07-botanical-persona-mask.png`, `../05-botanical-understory.png`.

```text
Use case: illustration-story. Recompose the two source images into a NEW wide 16:9 editorial illustration for a technical essay series index. The sources are used for the botanical drawing language and vocabulary only. Shared art direction: illustrated botanical field guide with opaque hand-painted gouache fields, fine near-black ink contours and leaf veins, subtle paper grain, recognizable plants, teal and jade broadleaf foliage, celadon/chartreuse fern tips, pale ivory, cornflower blue and coral blossoms, modest warm ochre accents. Make the value shapes readable when shown small. No text, logos, border, collage texture, embroidery, metallic rendering, or photography. Panorama on muted pale ivory, as an airy botanical plate. A visibly connected branching rootstock with fine side roots at the center of the composition grows into three divergent but interlinked shoots: a slowly unfurling fiddlehead, a broad-leaved sprig, a small lantern-shaped ochre seed pod. Show the branching logic clearly. Some small flowers and offshoots are welcome but keep the space generous and calm. Strong central silhouette, darkest ink accents away from the corners, work reads like a frontispiece to a field guide of how things grow and branch. Keep all major nodes in the middle 68 percent of the width, with the edges extending as airy marks. No human features, faces, eyes, axes, infographic labels or decorative frames.
```

### `hero-building-blocks.png`

Image references in prompt order `../07-botanical-persona-mask.png`, `../05-botanical-understory.png`.

```text
Use case: illustration-story. Recompose the supplied references into a NEW wide 16:9 editorial botanical landscape for the opening of an article about the parts of post-training. The sources establish a shared palette and line quality. Shared art direction: illustrated botanical field guide with opaque hand-painted gouache fields, fine near-black ink contours and leaf veins, subtle paper grain, recognizable plants, teal and jade broadleaf foliage, celadon/chartreuse fern tips, pale ivory, cornflower blue and coral blossoms, modest warm ochre accents. Make the value shapes readable when shown small. No text, logos, border, collage texture, embroidery, metallic rendering, or photography. Depict a quiet sunlit understory viewed straight in, as if readers can identify its component shapes and follow how they connect. Central focal cluster of broad teal leaves, curling new fern fronds, periwinkle blossoms and pale yellow seed pods at different growth stages, with three easily traced stems weaving across the image. Have some cooler green leaves in the background for depth, soft celadon and blue-green with a bit of airy daylight showing through the leaves, a warm dark-jade midtone rather than gloomy black. Clean areas between groups to make each plant's geometry visible. Occasional small coral and pale ivory flowers, avoid uniformly covering all blank space. Build a distinct composition with all important growth forms in the central 70 percent so a 4:3 center crop retains it. Naturalistic with a gentle storybook polish. No facial features, eyes, masks, explicit humanoid figures, botanical labels, tools, text or lettering.
```

### `hero-misalignment.png`

Image references in prompt order `../07-botanical-persona-mask.png`.

```text
Use case: precise-object-edit. Reframe this botanical shoggoth illustration as an editorial hero for a technical essay. Preserve the distinctive illustration, layers of jade and teal split leaves, real inked veins, central fern spiral, seed-shaped amber and teal eyes, coral/cornflower/ivory flowers, and the single pronounced carved ochre persona mask. The mask keeps its rounded golden leaf-husk form, dark eye cutouts, and composed smile. Preserve the grown green tendrils visibly threaded into either side. The sole large change is horizontal composition: move the complete mask and its connection vines inward toward the viewer’s center-left, with the CENTER of the full golden mask a little over one third of the image width from the left edge, overlapping a dark opening IN FRONT of the nearer leaves. Keep the right-side body of the creature with enough width to spread into the far right of the panorama, but give the leftmost quarter of the image only background plants and leaf silhouettes. Arrange the mask and central fern spiral to read clearly together inside a 4:3 centered thumbnail cut from this 16:9 master. Keep the actual output wide landscape 16:9, maintain rich dark botanical chiaroscuro, retain the original optical focal hierarchy and many eyes. One mask only, complete and undamaged. No white margin, text, montage, new face features, extra mask, aggression or gaping mouths.
```

### `specimen-pretrained.png`

Image references in prompt order `../07-botanical-persona-mask.png`, `../05-botanical-understory.png`.

```text
Use case: stylized-concept. Extract and reimagine the botanical creature in reference one as an isolated, unmasked botanical specimen to serve as the identity master for a sequence of illustrations. The second image informs the quiet plant morphology. Shared art direction: illustrated botanical field guide with opaque hand-painted gouache fields, fine near-black ink contours and leaf veins, subtle paper grain, recognizable plants, teal and jade broadleaf foliage, celadon/chartreuse fern tips, pale ivory, cornflower blue and coral blossoms, modest warm ochre accents. Make the value shapes readable when shown small. No text, logos, border, collage texture, embroidery, metallic rendering, or photography. True transparent surrounding background, no ground plane or drop shadow. Landscape aspect ratio, whole silhouette centered at medium scale with clean consistent 12% clear padding. A low, asymmetrical sprawling mass with a defined open area on the left of its mass, a single large curled fern fiddlehead on the specimen's left half, two overlapping broad split teal leaves in the upper right, exactly three unobtrusive amber seed-eye forms tucked under distinct leaf edges at different heights, a single open ivory blossom beside the rightmost eye, and a group of small blue flowers near bottom right. Two curling green tendrils loop toward the left into clear transparent space, leaving a mask-sized gap where their tips almost meet. These details are the identifying landmarks and should be individually legible. Use ochre green rhizomes at the bottom that connect the cluster. A gently strange older plant with many ways it could grow, no aggressive head, smile, mask or hidden humanoid face, no background vegetation. Preserve clear botanical silhouettes and delicate branching lines. Repose the creature into one self-contained spot illustration that fits an article margin. The bounding box including tendrils must fit on canvas and all strokes taper into the actual alpha. Export with genuine alpha.
```

### `references/signal-study.png`

Image references in prompt order `../05-botanical-understory.png`.

```text
Use case: stylized-concept. Draw a rough contact sheet for four tiny editorial botanical motifs. Shared art direction: illustrated botanical field guide with opaque hand-painted gouache fields, fine near-black ink contours and leaf veins, subtle paper grain, recognizable plants, teal and jade broadleaf foliage, celadon/chartreuse fern tips, pale ivory, cornflower blue and coral blossoms, modest warm ochre accents. Make the value shapes readable when shown small. No text, logos, border, collage texture, embroidery, metallic rendering, or photography. Four evenly spaced independent motifs laid out two by two, generous clear gutters and margins, each about the same visual weight with a different outer silhouette. Top left: one setting with two fern sprigs with the same sweep, one sturdy mature sprig beside a much younger shoot emulating its outline. Top right: a fork with exactly two comparable blossoms, one branch selected with a single warm ochre thread tie. Bottom left: exactly one scarlet/ochre lantern seed pod with one little blank leaf-shaped grade tag attached to the stem. Bottom right: one opened seed head releasing three adjacent seed forms with visibly unequal weights suggested by different sizes. Use a quiet light decorative editorial treatment and consistent line weight; each motif needs an easily readable silhouette at 128 pixels. Solid intrinsic colors with clean contours, genuine transparent background around the four motifs. No headings, marks or numbers on the tag, no icon plates, shadows, rendering on fabric, connecting lines or frame.
```

### `specimen-demonstrations.png`

Image references in prompt order `specimen-pretrained.png`, `hero-misalignment.png`.

```text
Use case: precise-object-edit. Make one editorial variant of the isolated botanical specimen in reference 1. Reference 1 is the whole model and exact layout reference. Keep its original 3:2 canvas framing, leaf contour positions, ink treatment, transparent pixel edges, same pose and scale, and the complete original plants including the highly distinctive lime curled fern, three amber seed eyes, split teal leaves, and ivory and blue flowers. Its grounded silhouette and pale root structure are identical across the series. The second reference supplies palette and, only if specified below, the exact mask design. The one main edit belongs between the two tendril tips that already curve into the left negative space. Keep the illustration in a genuinely transparent background, no haze, ornate frame, text, shading onto background, or painting outside the specimen. Create a first, roughly established assistant face in pale celadon botanical material within the empty space between the left tendrils. It is a lightly formed oval grouping of two overlapping waxy leaf bracts, their delicate veins still intact. Two tiny seed marks and an elegantly curved stem form a subtle friendly expression. The visibly woven leaves suggest a rough template of the smooth mask in reference 2, with restrained lighter green tint and edges, not a golden mask yet. Let the tendril tips support it with a believable connection. Everything beyond the left face and immediate attachment stays as in reference 1. Do not redraw the main body.
```

### `specimen-preference-rl.png`

Image references in prompt order `specimen-pretrained.png`, `hero-misalignment.png`.

```text
Use case: precise-object-edit. Make one editorial variant of the isolated botanical specimen in reference 1. Reference 1 is the whole model and exact layout reference. Keep its original 3:2 canvas framing, leaf contour positions, ink treatment, transparent pixel edges, same pose and scale, and the complete original plants including the highly distinctive lime curled fern, three amber seed eyes, split teal leaves, and ivory and blue flowers. Its grounded silhouette and pale root structure are identical across the series. The second reference supplies palette and, only if specified below, the exact mask design. The one main edit belongs between the two tendril tips that already curve into the left negative space. Keep the illustration in a genuinely transparent background, no haze, ornate frame, text, shading onto background, or painting outside the specimen. Add the refined assistant mask between the open ends of the two left tendrils. It is the same small ochre carved leaf-husk mask as in reference 2: slightly convex golden oval with a tapered leaf-like chin, narrow dark eyeholes, subtly raised nose, composed smiling mouth with no teeth, and a shallow vein down the forehead, held by living green tendrils visibly threaded into its two side holes. Keep it in proportion: around 15% of canvas width, friendly, immediately legible, left of the fern. Change only what lies in the original gap between the two tendrils and the very tips of stems that hold the mask. Keep the body from image 1 exact. Do not add any workshop, border, text, or extra foliage.
```

### `signal-demonstrations.png`

Image references in prompt order `references/signal-study.png`, `hero-building-blocks.png`.

```text
Use case: stylized-concept. Make one isolated square botanical spot illustration for a technical essay. Use the supplied contact sheet as the composition/style reference for the specified cell, and the accompanying hero as the color/material reference. Build a fresh, larger single motif, retaining clear silhouette and the reference’s field-guide gouache fills and fine dark ink veins. Teal and jade leaf greens, subtle paper-grain inside opaque pigment, restraint on outlines. Whole specimen fully visible, about 72–78% of canvas height, balanced clear margins and near centered. No other specimen, panel, typography, lettering, numerals, mount, card, outline around the asset, floor, shadow, glow, gradient backdrop, or full-bleed foliage. Surround with genuine fully transparent pixels extending all the way to the strokes. Must remain crisp and readable at 120 pixels. Use the TOP-LEFT study only. Two distinct fern stems emerge together, a clearly visible larger mature one slightly left and a tiny younger one slightly right. Both sweep into matching curled silhouettes, as if the second is following the first's shape. Subtle celadon highlights, compact teal leaf base. Avoid a fork of unrelated plant species, keep it a simple large and small matching pair.
```

### `signal-preferences.png`

Image references in prompt order `references/signal-study.png`, `hero-building-blocks.png`.

```text
Use case: stylized-concept. Make one isolated square botanical spot illustration for a technical essay. Use the supplied contact sheet as the composition/style reference for the specified cell, and the accompanying hero as the color/material reference. Build a fresh, larger single motif, retaining clear silhouette and the reference’s field-guide gouache fills and fine dark ink veins. Teal and jade leaf greens, subtle paper-grain inside opaque pigment, restraint on outlines. Whole specimen fully visible, about 72–78% of canvas height, balanced clear margins and near centered. No other specimen, panel, typography, lettering, numerals, mount, card, outline around the asset, floor, shadow, glow, gradient backdrop, or full-bleed foliage. Surround with genuine fully transparent pixels extending all the way to the strokes. Must remain crisp and readable at 120 pixels. Use the TOP-RIGHT study only. One V-shaped, upright fork of a stem carries two comparable open five-petaled blossoms. One bloom is soft ivory and one quietly cornflower. Tie a small distinctive ochre ribbon or thread around ONLY the stem on the cornflower side, clearly above where the stems join, so the selection of one branch is visible. Balanced, simple paired profile. No extra blooms, no tied bundle gripping both stems.
```

### `signal-scalar-reward.png`

Image references in prompt order `references/signal-study.png`, `hero-building-blocks.png`.

```text
Use case: stylized-concept. Make one isolated square botanical spot illustration for a technical essay. Use the supplied contact sheet as the composition/style reference for the specified cell, and the accompanying hero as the color/material reference. Build a fresh, larger single motif, retaining clear silhouette and the reference’s field-guide gouache fills and fine dark ink veins. Teal and jade leaf greens, subtle paper-grain inside opaque pigment, restraint on outlines. Whole specimen fully visible, about 72–78% of canvas height, balanced clear margins and near centered. No other specimen, panel, typography, lettering, numerals, mount, card, outline around the asset, floor, shadow, glow, gradient backdrop, or full-bleed foliage. Surround with genuine fully transparent pixels extending all the way to the strokes. Must remain crisp and readable at 120 pixels. Use the BOTTOM-LEFT study only. One brightly shaded coral-orange lantern seed pod with thin veins hangs from a curved greenery stem. A single tiny light ivory leaf-shaped blank score tag is tied to that stalk next to the pod, neither multiple tags nor stamped glyphs. One teal leaf, one celadon leaf, and a clear compact silhouette. The pod and tag must both read at article width.
```

### `signal-teacher-distributions.png`

Image references in prompt order `references/signal-study.png`, `hero-building-blocks.png`.

```text
Use case: stylized-concept. Make one isolated square botanical spot illustration for a technical essay. Use the supplied contact sheet as the composition/style reference for the specified cell, and the accompanying hero as the color/material reference. Build a fresh, larger single motif, retaining clear silhouette and the reference’s field-guide gouache fills and fine dark ink veins. Teal and jade leaf greens, subtle paper-grain inside opaque pigment, restraint on outlines. Whole specimen fully visible, about 72–78% of canvas height, balanced clear margins and near centered. No other specimen, panel, typography, lettering, numerals, mount, card, outline around the asset, floor, shadow, glow, gradient backdrop, or full-bleed foliage. Surround with genuine fully transparent pixels extending all the way to the strokes. Must remain crisp and readable at 120 pixels. Use the BOTTOM-RIGHT study only. One opened ochre seed head on a jade stem releases exactly three individual seed tufts visibly arranged as a tidy, short fan close to the pod, an adjacent large, medium and small seed. Subtle flax-colored seed hairs and deep sepals. Keep count easy, no flying dust or extra detached tiny seeds, differentiated scale clearly visible and overall silhouette compact.
```

### `specimen-verifiable-reward.png`

Image references in prompt order `specimen-pretrained.png`, `hero-misalignment.png`, `references/signal-study.png`.

```text
Use case: precise-object-edit. Make one editorial variant of the isolated botanical specimen in reference 1. Reference 1 is the whole model and exact layout reference. Keep its original 3:2 canvas framing, leaf contour positions, ink treatment, transparent pixel edges, same pose and scale, and the complete original plants including the highly distinctive lime curled fern, three amber seed eyes, split teal leaves, and ivory and blue flowers. Its grounded silhouette and pale root structure are identical across the series. The second reference supplies palette and, only if specified below, the exact mask design. The one main edit belongs between the two tendril tips that already curve into the left negative space. Keep the illustration in a genuinely transparent background, no haze, ornate frame, text, shading onto background, or painting outside the specimen. Add the refined assistant mask between the open ends of the two left tendrils. It is the same small ochre carved leaf-husk mask as in reference 2: slightly convex golden oval with a tapered leaf-like chin, narrow dark eyeholes, subtly raised nose, composed smiling mouth with no teeth, and a shallow vein down the forehead, held by living green tendrils visibly threaded into its two side holes. Keep it in proportion: around 15% of canvas width, friendly, immediately legible, left of the fern. Below the left mask add one compact pale-jade botanical sorting gauge to the isolated vignette, using the seed pod material vocabulary of image 3. It is a single clearly defined oval hole cut from a dried leaf mounted on a short woody bracket, with one golden seed pod resting neatly inside the exact fitted opening and all the other roots/space left alone. A thin stem curves toward it from below the specimen. The relationship between the shape of the gauge and one visible matching result should be apparent without a written check mark. Keep the bracket well inside the existing margins and distinct from the fern coil. This is the only addition alongside the mask. All main body landmarks, original pose and true transparent background from image 1 are precise invariants.
```

### `specimen-long-horizon.png`

Image references in prompt order `specimen-pretrained.png`, `hero-misalignment.png`.

```text
Use case: precise-object-edit. Make one editorial variant of the isolated botanical specimen in reference 1. Reference 1 is the whole model and exact layout reference. Keep its original 3:2 canvas framing, leaf contour positions, ink treatment, transparent pixel edges, same pose and scale, and the complete original plants including the highly distinctive lime curled fern, three amber seed eyes, split teal leaves, and ivory and blue flowers. Its grounded silhouette and pale root structure are identical across the series. The second reference supplies palette and, only if specified below, the exact mask design. The one main edit belongs between the two tendril tips that already curve into the left negative space. Keep the illustration in a genuinely transparent background, no haze, ornate frame, text, shading onto background, or painting outside the specimen. Add the refined assistant mask between the open ends of the two left tendrils. It is the same small ochre carved leaf-husk mask as in reference 2: slightly convex golden oval with a tapered leaf-like chin, narrow dark eyeholes, subtly raised nose, composed smiling mouth with no teeth, and a shallow vein down the forehead, held by living green tendrils visibly threaded into its two side holes. Keep it in proportion: around 15% of canvas width, friendly, immediately legible, left of the fern. Below the original roots keep it a single illustration but leave a small clear margin so a thin new trailing runner can weave from left to right through three distinct small upright wooden plant supports toward a final separate golden blossom on the right. Keep the original full shoggoth body in place. The lower runner and its supports are plainly visible on transparent pixels below the body, with two quiet intermediate gate shapes and an ochre ring around only the completed, rightmost blossom. This is a sequence of visible steps that ends in a final outcome, not decorative framing or a literal fence. Use the same field-guide perspective and subtle hand-painted colors for the trellis as for the plant. Preserve all the body from reference 1 and leave extra clear lower padding if needed. Complete 3:2 cutout with true transparent background.
```

### Verifier finishing edit

The initial verifier generation was the edit target. This finishing edit is the version in the set.

```text
Use case: precise-object-edit. Edit this transparent isolated botanical spot illustration. Preserve every detail of the big botanical subject and the golden smiling mask and exact pose and composition. The only area to touch is the small eye-shaped green and yellow object directly below the mask on the left. Replace that little shape with a distinctly straight-edged miniature wooden go/no-go sorting gauge, sized to be roughly as wide as the mask and isolated below it in the same small opening. From the front this unmistakably looks like a flat pale mint-green rectangular board with two straight square corners and a keyhole-shaped machined slot. A tiny vivid warm orange lantern seedpod with visible leaf veins and a short stem is clearly seated in the opening, and there is one tiny dark jade check mark on the right edge. It is an obviously separate tool with a regular geometric silhouette, not an eye, not a flower. Its pale tone makes it read clearly at small sizes against the adjacent deeper greens. Keep the fine hand-inked and matte painted field-guide style. Everything else stays pixel-for-pixel in place as far as possible. Original 3:2 proportions, genuine transparent background, full untouched plant and mask, no shadows outside outline, no extra text, no framing, no punctuation beyond the single small permitted check symbol.
```
