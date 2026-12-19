# Real-time 3D and games

For Three.js code load the matching `threejs-*` skill (fundamentals, loaders, lighting, interaction, performance…).
They are written for r186: check the project's version, and use Context7 when it differs. Blender MCP and the Unity plugin are for local use.

Ground, cloth, light and colour: [surfaces-and-colour.md](surfaces-and-colour.md), with working code.

## Pick the engine
| Need | Use |
|---|---|
| 3D inside a website or a web app | Three.js, or React Three Fiber in a React project |
| A game that opens from a link | Three.js with a small physics library, or Babylon.js |
| 2D game, quick | Godot, or canvas |
| Store game, heavy 3D | Unity or Unreal |
| Models, materials, renders | Blender |

## Assets
- Model in metres, apply scale, origin at the base, sensible names. Export GLB.
- Compress geometry (Meshopt or Draco) and textures (KTX2). Repeat with instances: seats, trees, lamps, windows.
- One hero object with real detail; everything far away stays simple.
- Keep a credits file: source, author, licence for every model, texture, photo, sound and map.

## Looks expensive
- One sun, one soft sky light, an environment map for reflections, filmic tone mapping, contact shadows.
- Roughness variation and small bevels matter more than polygon count.
- Muted colour with one accent. Fog to give depth and hide the edge of the world.
- Match a real photo from the same height and lens; list three differences; fix those; repeat.

## The close-up is the test
The wide view is easy. Most homemade 3D fails when the camera arrives. Decide the closest distance first, then build
for it.
- Everything within about 10 metres of the camera needs real material (fabric, wood, sand, metal) with a texture or
  procedural grain, a visible thickness, and small parts: seams, ropes, pegs, handles, folds, cushions, a light inside.
- Openings show depth: an interior with warm light, never a flat coloured rectangle.
- Dark objects keep visible form. Give them fill light, a rim from the sun and a colour lighter than black.
- Break repetition: small changes in rotation, scale, folds and props.
- The ground has footprints, stones or ripples near the camera, and objects sit in it, not on it.
- If you cannot reach this with code, use a good licensed model or a real photo, or stop the camera further away.
  A beautiful distance beats an ugly close-up.

## Camera
- Move along a curve with a separate look-at target. Ease in and out. No free orbit unless it helps the job.
- Far, near, inside. Return along the same path.
- The arrival frame is composed like a photograph: the promised thing (sunset, stage, sea) is in the open part of the
  frame, nothing blocks it, and the interface covers none of it. Test every choice, not only the first.
- Never roll or shake on a page people use for buying something.

## Game feel, in this order
1. Grey boxes and controls. Is moving fun with no art?
2. Fixed time step for physics, so it plays the same on slow and fast phones.
3. Goal, fail, restart in under two seconds.
4. One full level, then art, then sound, then menus.
5. Feedback on every action: sound, small camera push, particles.
6. Touch: follow each finger separately, big targets inside the safe area, and release all input when the page
   loses focus.

## Performance targets
- 60 fps on a recent phone, never below 30 on a mid-range one. Cap pixel ratio at 2.
- Keep draw calls low (about 100 on phones). Measure on a device, not only on a laptop.
- First view under about 5 MB; load the rest after. Show a still while loading.
- Pause when hidden. Free geometry and textures when leaving the page.
- Offer a still or a plain version if WebGL is missing or the device is weak.
- In a Capacitor app, test inside the real WebView: memory limits are lower than in the browser.

## Definition of done
Works from a fresh load on a real phone, over mobile data, with sound off, after switching apps and back, in both
languages, and with credits reachable from the menu.
