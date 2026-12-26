# Knit Happens

[Make a sweater](https://fijolekprojects.github.io/advent-of-slop-02-ugly-sweater/) for [Day 2 of Advent of AI Slop](https://advent-of-slop.quesma.com/day/2/).

Pick a Japanese souvenir, choose a yarn color and dial up the chaos. Drag to turn the sweater. Use + to inspect the wool up to 64×. Choose Microscope and tap a microbe to mutate the design. Save PNG exports the garment at the current angle and magnification.

![The lucky cat sweater and mutation controls](./public/preview.png)

## How it was made

Codex using GPT-6 built the page with TypeScript and [Three.js](https://threejs.org/). Roughly 18,000 generated tokens went into the project and testing (estimate, exact usage unavailable). A [Blender](https://www.blender.org/) script shapes the sweater and exports its mesh. An offline renderer twists fibers into three-ply yarn and bakes the shading and stitch coordinates into a seamless swatch. A WebGL shader dyes the fibers by stitch. Another 84,500 curved hairs project from the garment in 3D. The microbes are animated SVG controls.

Run `pnpm install`, then `pnpm dev`. Use `pnpm build` to typecheck and build. The mesh is committed. To regenerate it, run `blender -b --factory-startup -P sweater.py` from the repository root with Blender 5.3.

The wool map is also committed. To rebuild it from the repository root with a C++17 compiler and zlib, run `c++ -O3 -std=c++17 yarn.cpp -lz -o /tmp/knit-yarn && /tmp/knit-yarn`.

## Sources

The sweater, logo, microbes and pixel motifs were drawn or generated in code for this entry. The interface uses [Lucide](https://lucide.dev/) icons and locally bundled [Fredoka](https://fontsource.org/fonts/fredoka) and [DM Sans](https://fontsource.org/fonts/dm-sans) fonts. The badge and deployment workflow come from the [Advent template](https://github.com/QuesmaOrg/advent-of-slop-template).
