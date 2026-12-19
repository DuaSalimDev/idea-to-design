# Film pipeline (generated stills and clips, played by code)

For R1, R2, R3, R4 and R8. Costs money on an outside service: give the price of each step and wait for a yes.
Model names change quickly; check what the service offers today instead of trusting names written here.

## 1. Stills first
- Make **one master image** and approve it. Everything else is made with it as the reference.
- Describe a photo, not an effect: lens, time of day, weather, materials. Add "no text, no logos, no people".
- Write one style line and paste it unchanged on every prompt. This keeps six scenes looking like one film.
- Leave empty space in the frame where the interface will sit.
- Put all stills side by side before paying for motion. Check windows, towers, rows, faces, horizon.
- Reference images pull toward their own angle. For a back view, spell out what is different: which side the
  camera is on, the mirrored order, where the sun is.

## 2. Clips
- About five seconds each, two or three events at most. Three short takes beat one long one.
- Give a start image and an end image. The end of one clip is the start of the next.
- To *continue* a clip, use the service's extend mode. Restarting from the last frame usually changes framing.
- Say the camera in one sentence: direction, height, distance, ending. Name what must stay solid.
- Draft cheaply. Pay for the final only after step 3.

## 3. Check before paying
- Make a contact sheet (ffmpeg, about 12 frames) and look for doubles, melting, clipping through walls.
- Measure the join: average pixel difference between the last and next frame. Around 2 of 255 is the same
  frame; around 12 is a visible jump.
- Rewrite only the broken moment, not the whole take.
- If it looks flat: the camera is too far, it holds still too long, or the light is too orange.

## 4. Finish
- Upscale, then encode H.264 MP4 forward, and a reversed copy for going back. One large and one phone size.
- A keyframe every 12 frames if the page will jump inside the clip.
- For scroll scrubbing export WebP frames instead (about 120 a clip, two widths). Keep a page under about
  20 MB on desktop and 8 MB on phones.
- Use the first and last frames as the page's still images so nothing flashes.

## 5. Playback
- Fetch each clip whole, then play it on a full-screen canvas over the matching still.
- Show loading inside the button or a thin line, never a blank screen.
- Sound only after a press, with a toggle. If the browser blocks it, play silently.
- Ignore a second press during a flight, or retarget to the new place.
- Reduced motion: swap the stills with no film. No JavaScript: the page still reads and the form still works.

## Rendering real 3D to video instead
Make the scene a function of time (draw exactly the frame at second *t*, no clock, fixed random seed), capture
frame by frame in a headless browser, join with ffmpeg. For physical light use Blender in the background: one
test frame first, then the range.

## Honesty
A generated place is not the real place. For real property, hotels, tours or seats, label it as an illustration
or use real photography. Never present a generated view as the view the customer is buying.
