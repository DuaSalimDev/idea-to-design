# Recipes

Each recipe: what people see, why it works, how to build it, traps, and where it fits.
"Inferred" marks anything worked out from watching, not confirmed by the maker.

## Principles shared by all of them

1. **The object is the interface.** The stadium is the seat map. The plane is the cabin picker.
   No separate diagram next to a pretty picture.
2. **One unbroken route.** Far, near, inside. The camera travels; the page never cuts or reloads.
3. **Stop to choose, move to arrive.** Motion between decisions, a sharp still frame during them.
4. **The payoff is personal.** "The view from *your* seat", "*your* kitchen, *your* price".
5. **Interface stays small.** One glass chip, one panel, one button. The scene fills the screen.
6. **Always a way back**, along the same path in reverse.
7. **Real light beats effects.** Natural daylight and muted colour look expensive; orange HDR, neon
   and glow look generated.
8. **Close camera, real speed.** Slow drifting wide shots look like a render.

---

## R1 Pick it on the real thing
*Seen in: stadium ticketing, airline ticketing, tower residences.*

**Route:** whole object from above, hover a section (it lights up with name, price, availability),
click, the camera flies in, hover single seats, pick one, a ticket slides in with the view from it,
upgrade, fly to the better place, back out.

**Two ways to build**
- *Real-time 3D:* one compressed model, seats drawn as instances, pointer picking by raycast, camera
  moved along a path by a timeline. The airline demo works this way: Three.js, GSAP with ScrollTrigger,
  one GLB with Meshopt and KTX2 textures, instanced meshes, filmic tone mapping (read from its code).
  Its route: top-down aircraft with the roof cut away, cabin, class, window view.
- *Film:* a sharp still wherever the visitor chooses, short clips between them. Hover areas are polygons
  traced on each still and stored as fractions of its size, so they scale. Taken seats are tinted on a
  canvas with a hue blend so shading survives.

**Must have:** live availability from the real backend; a hold timer once a seat is picked; a plain list
of the same options for keyboard, screen reader and slow phones; sold-out states that say so.

**The payoff:** "your view" looks *outward* from the chosen place to what makes it worth the price. It never shows the
neighbours or the back of the object. Each place gets its own view.

**Traps:** tracing hover areas on a different frame than the one shown; doubled stairs or rows mid-flight;
treating the picture as the source of truth for price or stock.

**Fits:** flights, events, boats, camps, hotel rooms, restaurant tables, villas, parking.

## R2 It builds itself
*Seen in: apartment block that rises from a dirt lot.*

**Route:** empty lot with a headline that admits it ("none of them here yet"), one button, the thing
assembles around the camera with its own sound, lands on the finished result and the headline flips.
A quiet "take it back" button reverses it.

**Build:** four stills of the same corner at four stages, three clips of about five seconds joined on
identical frames, plus a silent reversed copy. The button fills as the film loads. Film draws on a canvas;
the finished still sits underneath so nothing flashes at the end.

**Why it works:** parts lock into place right at the lens, with sound on each hit. Sound is allowed
because the visitor pressed a button. Always offer a sound toggle.

**Code-only version:** layered SVG or 3D parts dropping in on a timeline; same headline flip.

**Fits:** property, renovation, furniture, food, a tour itinerary or a package assembling itself.

## R3 Choose your view
*Seen in: three-tower waterfront development.*

**Route:** full-screen place, one tall frosted panel with five named views and small thumbnails. Pick
one and the camera flies there without a cut.

**Build:** put the views on a ring. One clip joins each pair of neighbours, so five views need five clips
(a sixth if the camera must pass behind something). Going back plays a reversed copy. Skipping a view
plays the clips faster. Aim for about two seconds a hop. Keep a quarter of every still empty for the panel.

**Traps:** water and people look wrong in reverse; all stills must come from one master image or the
building changes shape between views.

**Fits:** resorts, forts, islands, a city page, a venue with several spaces.

## R4 Scroll is the journey
*Seen in: private jet through cloud to coast, agency sites.*

**Route:** one sticky stage. Scrolling moves the visitor along a trip: cloud, aircraft, coast, landing.
A tiny readout gives the scroll meaning (altitude, distance, time, temperature). The form at the end is
an object from the story, such as a boarding pass.

**Build:** one progress number from 0 to 1 drives everything. Use image sequences (about 120 WebP frames a
clip, two sizes), not a seeked video. Load every second, fourth, eighth frame first so scrubbing never
shows a blank. Blend neighbouring frames. Weather (fog, dust, rain) is a shader on top, so it can thicken
at the right moment and part around the cursor.

**Rules:** the film never freezes and never changes framing between clips. Slow single-direction camera
moves scrub best. Give people a skip link and normal readable content without motion.

**Fits:** tours, desert and mountain routes, a brand story, an annual report.

## R5 From drawing to city
*Seen in: masterplan that grows from a line drawing (Claude with Blender).*

**Route:** a thin ink plan, the plan extrudes into white blocks, materials and trees arrive, the camera
goes from orbit to street to one tower, thin leader lines name each part, then back to the whole.

**Build (partly inferred):** layout as data (roads, plots, heights), geometry generated by a Blender
Python script or directly in Three.js, repeated parts as instances, one hero building with real detail
and the rest simple. Labels are HTML pinned to 3D points.

**Look:** near-white ground, pale blue glass, soft shadow, green only for planting, small technical labels.

**Fits:** developers, museums, airports, digital twins, a map of a region's experiences.

## R6 Configure it, see the price
*Seen in: kitchen renovation site on a phone.*

**Route:** photo hero with a warm headline, then "build yours in three choices": layout, finish, top. A
small isometric model updates with every tap. A live price **range** follows. The enquiry form already
holds the choices and asks for a name and phone only. Then what happens next, then questions and answers.

**Why it works:** it answers the hardest question (what will mine look like, what will it cost) before
asking for anything. The business receives a half-closed sale.

**Build:** options as data; a small 3D scene or pre-rendered combinations; price rules on the server, never
trusted from the browser; choices kept in the URL so a plan can be shared. Progress shown as 3 short bars.

**Fits:** custom trips, group packages, events, furniture, cars, wedding and camp setups.

## R7 Calm full-bleed app
*Seen in: a nature app running in the iPhone simulator.*

**Look:** one photograph or living scene fills the screen edge to edge. A calm serif headline. One glass pill as the main action. Small round icons. One palette drawn
from the photo (deep green, cream, a lime accent). Floating particles, very few.

**Screens:** welcome, pick a place by tapping points on the scene, a contour-line map with glowing pins, a
place page rising over its own photo, a quiet "saved" moment with a soft glow.

**Build:** photo with a dark-to-clear gradient only where text sits, slow parallax, shared-element move from
card to page, drag-to-close sheets, light haptics. The contour map is SVG lines, not a map provider.

**Change from the reference:** it puts one word of the headline in coloured italics, which is now a common sign of
generated design. Let the photo carry the colour and keep the headline one voice. Arabic letters are never slanted.

**Fits:** experiences, wellness, hotels, meditation, reading.

## R8 Animated short
*Seen in: a boy in Omani dress cycling through an old mud-brick quarter at sunset.*

**What makes it feel like a film:** one simple story with a small problem (he falls, gets up, rides on),
one time of day for every shot, a limited palette (terracotta, violet sky, one blue object), and real local
detail: embroidered cap, patterned scarf, carved door, palms, fort walls, woven baskets.

**Shot order:** wide to set the place, medium on the character, close on the face, detail (wheel, hands),
the event, recovery, a high wide to end.

**Build (inferred, the maker did not say):** character sheet first (front, side, expressions), place sheet
next, then each shot as a still from those sheets, then short clips, then sound. Keep one written style line
and paste it on every shot unchanged.

**Care:** have someone who knows the culture check clothing, script and architecture.

## R9 Objects you can feel
*Seen in: the dqnamo component lab.*

Small interface parts that behave like real things: a ticket with a torn edge and slight depth, a postage
stamp frame, a receipt that prints when payment clears, a card you tap on a reader, hold-to-confirm with a
timed undo, a drop area that leans toward the file, a button that resizes with its label, foil that shifts
with the light, a logo that traces itself while loading, a signature that draws itself.

**Use one or two per product**, at the moments that matter: payment success, check-in, cancel, save.
Sound and haptics optional and quiet. Every one needs a plain version for reduced motion.

**For payments:** the animation starts only after the server confirms. Never let motion suggest success early.

## R10 Real place, playable
*Seen in: a racing game along the Muttrah corniche.*

**Order that works:**
1. Get the real line or footprint from open map data and draw it from above. Check north and left/right first.
2. Make the first 150 metres playable with grey boxes. Controls before beauty.
3. Match one real photo from the same spot and camera height; list three differences; fix those.
4. Extend section by section, saving a working copy each time.
5. Add a second camera, touch controls with two fingers at once, weather that really changes grip.
6. Add rivals and an intro last. Test on a real phone over mobile data.

Keep a credits file for map data, photos, models and sounds. See 3d-and-games.md.

## R11 Scroll choreography
*Seen in: luxury property pages.*

The layout itself moves: a masked opening, a hero the camera sinks into, a sentence whose words spread apart,
a sideways section sized by its own content, curtains cut with clip-path, a page that shrinks into a card as
the footer rises.

**Rules:** no two sections animate the same way; every entrance has a matching exit so scrolling back rewinds
it; three flat colours and let photography carry the richness; transforms, opacity and clip-path only.
**Stack:** GSAP (ScrollTrigger, SplitText) with or without Lenis. Do not split Arabic words into letters:
it breaks the joined script. Animate whole words or lines.
