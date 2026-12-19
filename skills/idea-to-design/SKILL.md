---
name: idea-to-design
description: Turns a short or rough idea into a finished, high-end result by reading the intent behind it and picking a proven technique from a saved library. Covers cinematic websites, "pick it on the real thing" ticketing (stadium, plane, tower), scroll films, product configurators, calm premium apps, 3D scenes, browser games and animated shorts. Use when the user describes a design, site, app screen, game, 3D scene or video in a few words, says "make it like that reel", "سوّي لي تصميم", "أبغى شي مثل", "فكرة", asks for something creative, cinematic, 3D, interactive or immersive, or wants ideas for how something could look. Not for small fixes to an existing screen.
---

# Idea to design

The user gives an idea in a sentence. Your job is to understand what they are really after,
choose the technique that delivers it, and bring back something finished. They should not
have to write a long prompt.

## 1. Read the intent (before any tool or question)

Write these five lines for yourself, then show the user a 2-3 line version in their language:

1. **Feeling**: what should someone feel in the first three seconds? (awe, calm, trust, play)
2. **Moment**: the one thing people will remember and show a friend. One, not five.
3. **Job**: what must the visitor manage to do? (book, choose, enquire, play)
4. **Subject**: the real object or place at the centre. The design comes from it.
5. **Limits**: existing brand, language, device, budget, deadline.

Reading between the lines:

| They say | They usually mean |
|---|---|
| "like that video / reel" | The route and the moment of that video, with their own subject. Not a copy |
| "creative", "wow", "مبدع", "حيوية" | One strong moment with real motion. Not more effects everywhere |
| "professional", "فخم", "premium" | Fewer elements, real photography, exact spacing, slow confident motion |
| "simple", "مرتب", "بدون زحمة" | Remove things. Keep the main action obvious |
| "3D" | Something they can turn, enter or choose from. A spinning object is rarely enough |
| "I don't like it" with no reason | Ask which part, or show 2 clearly different directions. Never reshuffle the same one |

Ask a question only if the answer changes what you build and you cannot show both options.
One question at most. Otherwise say what you assumed and go.

Read [taste.md](references/taste.md) every time: it holds what this user has kept and rejected.

## 2. Pick the technique

Choose **one** lead recipe. A second may support it, never compete with it.
Details, steps and traps are in [recipes.md](references/recipes.md).

| The idea is about | Recipe |
|---|---|
| Choosing a seat, room, floor, plot, table, campsite | R1 Pick it on the real thing |
| Something being built, restored, assembled, cooked | R2 It builds itself |
| A place worth seeing from several sides | R3 Choose your view |
| A journey, trip, flight, descent, story | R4 Scroll is the journey |
| A masterplan, city, museum, large site | R5 From drawing to city |
| A custom product with options and a price | R6 Configure it, see the price |
| Wellness, nature, travel, meditation, quiet luxury | R7 Calm full-bleed app |
| Heritage, children, a brand story, a short film | R8 Animated short |
| Small moments: pay, confirm, ticket, receipt | R9 Objects you can feel |
| A drivable or walkable real place, a browser game | R10 Real place, playable |
| A luxury page where layout itself moves | R11 Scroll choreography |

Nothing fits? Combine the *principles* at the top of recipes.md; do not force a recipe.

## 3. Choose how to make it

| Route | Good for | Cost |
|---|---|---|
| **Code only** (CSS, SVG, canvas, GSAP or Motion) | R6, R7, R9, R11 | Free |
| **Real-time 3D** (Three.js, models from Blender) | R1, R5, R6, R10 | Free, more build time |
| **Generated stills and film** played by code | R1, R2, R3, R4, R8 | Paid credits on an outside service |

- Real-time 3D when the visitor must move freely or the data is live. Film when the path is fixed
  and realism matters most.
- Film steps: [film-pipeline.md](references/film-pipeline.md).
  3D and games: [3d-and-games.md](references/3d-and-games.md), and always
  [surfaces-and-colour.md](references/surfaces-and-colour.md) so ground, cloth and light look real.
- **Before any paid or outside service:** say the service, the cost and what would be sent, and
  wait for a yes. Never send customer data, private photos or unreleased work.
- Never install a skill, package or connector without showing it first.

## 4. Work in this order

1. Show the reading, the recipe and the moment in 3 lines. For a big build, wait for an OK.
2. Make **one still frame** of the key moment first (a static screen, one render, one image).
   If the still is not beautiful, motion will not save it.
3. Build the moment, then the path into it, then the rest of the page.
4. Look at it: screenshots at 375 and 1440, and a contact sheet of frames for anything that moves.
   Run [quality-check.md](references/quality-check.md) on them. Compare side by side with the reference, name the
   three biggest gaps and fix them.
5. Check Arabic and English, slow network, reduced motion, and a mid-range phone.
6. Show the result with what is real, what is sample data, and what was not tested.

Inside an existing product, the brand wins: use its tokens, components and fonts, and follow the
project's own rules. This skill supplies the idea and the
technique, not a new visual identity.

## 5. Ready prompts

[prompts.md](references/prompts.md) has fill-in prompts for each recipe, for use here or in another
tool. [toolbox.md](references/toolbox.md) says which helper to use at each stage and when a design feels off.
[sources.md](references/sources.md) lists where every technique came from, the outside skills
that were reviewed, and which are worth installing for which job.

## Adding to the library

When the user shares a new reference: look at it frame by frame, write down the route, the moment,
how it is made (mark anything you inferred), what it costs, and where it would fit. Add it as a new
recipe or improve an existing one. When they keep or reject something, add one dated line to taste.md.
