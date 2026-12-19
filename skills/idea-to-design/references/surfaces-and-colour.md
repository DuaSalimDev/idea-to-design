# Surfaces and colour in 3D

Read this before building any 3D scene, place or game. The first version of a scene usually fails in two ways: the
ground looks like one smooth sheet, and the picture looks like one colour getting lighter and darker.
Working code for everything below: [desert-scene.js](desert-scene.js) (sand, dunes, sky, cloth tents, fire).

## Ground that reads as a real material
Build it in layers. If one is missing, it looks like plastic.

| Layer | Size | Sand | Other ground |
|---|---|---|---|
| Shape | 20-100 m | Dunes with a long slope, a sharp crest and a short steep side | Hills, banks, kerbs |
| Pattern | 0.3-3 m | Wind ripples that bend and fade in places | Paving joints, grass clumps, cracks |
| Wear | 0.2-1 m | Footprints only where people walk, uneven and half filled | Stains, tyre marks, puddles |
| Grain | under 1 cm | Speckle that appears only near the camera | Pores, gravel, blades |
| Things on it | any | Stones, dry plants, pegs, rugs | Leaves, litter, drains |

- The pattern must change the **light**, not only the colour: feed its height into the normal.
- Fade each layer out before it gets smaller than a pixel, or it shimmers far away.
- Regular spacing looks fake at once. Vary size, angle and position, and leave gaps.

## Colour with life
- Use **at least four related hues** on one large surface (for sand: ochre, apricot, pale cream, rust) and let them drift
  across metres. One hue with light and dark is what people call "a gradient".
- **Warm light, cool shadow.** The sun is orange, so the shadow takes the blue of the sky. This does more than any effect.
- Put the shadow colour in hollows and the pale colour on ridges.
- One accent family from the culture or subject (woven red, teal), used in small areas.
- The sky has at least three colours plus a visible sun or lit clouds. Match the fog to the horizon.
- Test: make the screenshot tiny. You should still name three colours.

## Cloth and tents
Curved and sagging between poles, uneven woven strips, visible thread, ropes and pegs, an open front with a rug, cushions
and a lamp. Patterns drawn once on a canvas. Have someone who knows the craft check traditional patterns.

## Keep it fast
- Never calculate layered noise for every pixel of every frame. Compute it once into a small repeating texture and read it.
  In the desert scene this took a laptop's built-in graphics from 91 ms to 17 ms a frame with the same look.
- Refresh shadows only when something moves (`shadow.autoUpdate = false`).
- Measure by drawing several frames and then reading one pixel. A frame counter lies when the window is hidden, and timing
  the draw call alone measures the processor, not the graphics card.

## Before saying it is done
Look at the widest view, the closest view and three different choices, after the camera has stopped. Ask: what is the
ground made of? Which colours are here? What would I touch? If the answer is not immediate, go back one layer.
