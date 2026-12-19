# Toolbox

Which helper to reach for at each stage. Use a helper only if it is installed; otherwise do the step by hand.
Never install one without showing it first.

## While designing
| Stage | Helper |
|---|---|
| The idea is still vague | superpowers `brainstorming`; impeccable `shape` |
| Compare versions with live controls | `playground`; impeccable `generate` |
| Build the screen | `frontend-design`, the project's own components |
| Motion | `emil`, GSAP or Motion docs |
| 3D | `threejs-*`, Blender |

## When something feels off (impeccable commands)
| It feels | Run |
|---|---|
| Bland or safe | `bolder` |
| Loud, crowded | `quieter`, `distill` |
| Badly spaced, no order | `layout` |
| Plain text, weak headings | `typeset` |
| Grey and lifeless | `colorize` |
| Cold, forgettable | `delight` |
| Wrong on phones | `adapt` |
| Confusing words or errors | `clarify` |
| Breaks with long text or no data | `harden` |
| Slow | `optimize` |
| Nearly done | `critique`, then `audit`, then `polish` |

## Finding and keeping skills
- Look for a skill: `npx skills find <word>` and skills.sh. The catalogue lists installs, which
  shows popularity, not safety. Read the SKILL.md and any scripts before installing.
- Turn repeated work into a skill: `skill-creator`.
- Learn from corrections: log what the user corrected, where it came from and the smallest rule that would have
  prevented it. Change a skill only with evidence from real sessions and the user's yes. The public
  `task-observer` skill does this in every session, which costs tokens each time.

## Planning and building (superpowers)
brainstorming → writing-plans → test-driven-development → executing-plans → verification-before-completion;
systematic-debugging for bugs.

## A model inside your own product, for free
Public list: github.com/mnfst/awesome-free-llm-apis. It includes Google Gemini, Groq, Cohere, OpenRouter, Cloudflare
Workers AI, NVIDIA and OVHcloud.
- Good for trying an idea, a game character, sample text or a school project.
- Not for customer data, company code or a paid product: some may use free-tier prompts to improve their products, some
  forbid commercial use, limits are low and free models disappear. Read the terms of the exact provider.
- Keep keys on the server, never in the page.
- They do not replace the assistant you are using now. Avoid proxies that route it through unknown providers.
