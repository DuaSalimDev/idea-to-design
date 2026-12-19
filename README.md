# idea-to-design

A skill for Claude that turns a one-line idea into a finished design. It reads what you are after, picks a proven technique from its library, builds the key moment first, then checks the result against real screenshots.

> "I want visitors to choose their tent spot in a 3D desert camp."

That is enough. It tells you how it understood the idea, what people will remember, and how it will build it.

## What is inside

| Recipe | For |
|---|---|
| Pick it on the real thing | Seats, rooms, plots, tables chosen on the real stadium, plane or building |
| It builds itself | Property, food, renovation, packages |
| Choose your view | Resorts, landmarks, venues |
| Scroll is the journey | Trips, brand stories |
| From drawing to city | Masterplans, museums, digital twins |
| Configure it, see the price | Custom products and trips |
| Calm full-bleed app | Travel, wellness, hotels |
| Animated short | Heritage, children, brand films |
| Objects you can feel | Payment, check-in, tickets, receipts |
| Real place, playable | Browser games in real streets |
| Scroll choreography | Luxury pages |

It also has a film pipeline, a 3D and games guide, a guide to realistic ground, cloth and colour, a quality check that catches generic-looking design, a toolbox, ready prompts and a list of sources.

## Install

Text files and one example scene (`desert-scene.js`) for Claude to learn from. Nothing runs on its own: no hooks, no background services.

**Claude Code (macOS, Linux)**

```bash
git clone https://github.com/DuaSalimDev/idea-to-design.git
mkdir -p ~/.claude/skills
cp -R idea-to-design/skills/idea-to-design ~/.claude/skills/
```

**Claude Code (Windows PowerShell)**

```powershell
git clone https://github.com/DuaSalimDev/idea-to-design.git
New-Item -ItemType Directory -Force ~\.claude\skills
Copy-Item idea-to-design\skills\idea-to-design ~\.claude\skills\ -Recurse
```

**claude.ai**: zip the folder `skills/idea-to-design` and upload it under Customize, Skills.

Start a new chat and describe your idea.

## Make it yours

Open `references/taste.md` and write what you like and dislike. Add one line each time you keep or reject a design. This file makes the biggest difference.

## Good to know

- Film-style recipes use paid image and video services. The skill asks before spending.
- For 3D and games, [threejs-skills](https://github.com/CloudAI-X/threejs-skills) is a good companion.
- The techniques were learned by studying public work, credited in `references/sources.md`. Keep the idea, never copy someone's artwork or text.

## بالعربي

سكل لـ Claude تحوّل فكرة من سطر واحد إلى تصميم كامل. تفهم قصدك، وتختار الأسلوب المناسب، وتبني أهم لحظة أول، ثم تفحص النتيجة من صور حقيقية. تدعم العربي والإنجليزي.

1. انسخ المجلد `skills/idea-to-design` إلى `~/.claude/skills/`.
2. اكتب ذوقك في `references/taste.md`.
3. افتح محادثة جديدة واكتب فكرتك بسطر.
