# ChatForge — design plan

## The subject

- **Subject:** a workshop for building your own AI chatbots. You don't pick a bot from a
  list — you *forge* one: give it a name, a temperament, a body of expertise, and it becomes
  a character you talk to. The vocabulary is the blacksmith's: the bench, the forge, the
  strike, the quench, sparks.
- **Who uses it:** a curious tinkerer on their phone — someone who wants a bot that talks
  like a blunt marine engineer, a gentle writing coach, a 1920s detective — and wants to
  keep it, name it, and come back to it. Not an enterprise admin.
- **Core action:** two, joined in a loop — **strike** (turn a description into a bot) and
  **talk** (a real conversation with that bot, streamed back a word at a time).
- **Moment of use:** one hand, on the couch, late; a burst of "ooh what if it were a…"
  followed by a long scroll of conversation. Long messages, so type must be comfortable at
  body size and the composer must sit above the keyboard.

## Three directions

1. **Cold iron workshop.** Graphite and pale steel, one ember orange, condensed heavy
   numerals, monospaced labels like a forge readout, bot plates that look cast. *(picked)*
2. **Hearth & paper.** Warm cream, brass, serif body, linen textures, a "recipe book of
   personas". Lost: it's the cozy-but-safe direction every food-adjacent app lands in, and
   the ember would have to be muted to fit, which kills the app's energy.
3. **Terminal.** Black, phosphor green, monospace everywhere, a "build a prompt" CLI feel.
   Lost: it flatters people who already know what a system prompt is and alienates the
   tinkerer; and it makes a chat app look like a debugger.

Why 1 wins: the app's core gesture is heat applied to metal — a thing that starts glowing,
takes a shape, and cools into something you keep. That gives a signature moment no template
has, and iron/ember holds high contrast for long reading in both themes.

## The chosen direction

### Palette (light: pale steel shop floor · dark: the forge at night)

| Name | Light | Dark | Token |
|---|---|---|---|
| Ember | `oklch(0.63 0.19 45)` | `oklch(0.70 0.18 48)` | `--accent` (the one hot color: the strike, the send, the live state) |
| Steel | `oklch(0.962 0.004 250)` | `oklch(0.155 0.008 255)` | `--background` |
| Plate | `oklch(1 0 0)` | `oklch(0.205 0.010 255)` | `--surface` |
| Graphite | `oklch(0.185 0.012 260)` | `oklch(0.965 0.003 250)` | `--foreground` |
| Quench | `oklch(0.55 0.09 215)` | `oklch(0.68 0.09 215)` | cool blue-green — the "bot is thinking" state and secondary data |
| Slack | `oklch(0.52 0.012 260)` | `oklch(0.70 0.012 255)` | `--muted` — timestamps, captions |

Dark is *the forge at night*: not the light theme inverted, but a lower, warmer key where
ember reads as light rather than paint. Ember is the only saturated color in the app; every
other surface is neutral. That restraint is what makes it read as heat.

### Type voice

SF Pro throughout — this is a reading and typing app, so the body face must be the one the
phone is designed around. The voice comes from contrast, not a novelty face:

- **Screen titles** 30–34pt, weight 800, tracking tight (`tracking-tight`).
- **Bot names on their plates** 20pt, weight 700.
- **Labels** 11pt, weight 700, uppercase, `tracking-widest`, muted — the stencilled
  nameplate of a machine. Used only where something really is a category.
- **Data** (message counts, dates) SF Mono via `font-mono`, which is the forge readout.
- **Message body** 16pt with normal leading; the bot's messages sit on a plate, yours on
  an ember bubble.

### Imagery: struck monograms, no photographs

There are no photographs and no illustrations. Every bot is identified by a **monogram
struck into its plate**: its initials, two letters, letterspaced heavy, in capitals, cut into
a square tile of metal. The tile is `bg-accent` with `text-accent-foreground` for the plate
the user is talking to and `bg-surface-tertiary` with `text-foreground` for the rest, so the
ember in a room of grey plates is the app's whole visual argument.

This is deliberate, not a fallback: a photograph would say "we picked this character for
you", and the monogram says "this is a piece of metal you made". It also means a bot the
user invents in five seconds looks exactly as finished as a seeded one, and the app has no
image assets to load, no credit, and nothing to go stale. Two-letter monograms are
computed from the first letters of the first two words (or the first two letters of a single
word), always uppercase.

### The shell

```
┌─────────────────────────────┐
│  the forge            (30pt)│   large title, no header bar
│  3 plates on the bench      │
│                             │
│  ┌────────────────────────┐ │   a bot plate: sigil + name +
│  │ ▣  Anvil               │ │   one-line temperament, cool
│  │    blunt · marine eng. │ │   metal edge, ember hairline
│  └────────────────────────┘ │
│  ┌────────────────────────┐ │
│  │ ▣  The Archivist       │ │
│  └────────────────────────┘ │
│                             │
│      ╭─────────────╮        │   the strike button floats
│      │  + Strike   │        │   above the glass tab bar
│      ╰─────────────╯        │
├─────────────────────────────┤
│  ⌂ Forge   ✦ Sparks   ◉ You │   liquid glass bar, ember tint
└─────────────────────────────┘
```

Content scrolls under the glass bar; the strike button is inset above it, never covered.

### Screens

**1. The forge (home) — drawn two ways**

```
A) BENCH LIST                       B) ONE BIG ANVIL
┌───────────────────────┐           ┌───────────────────────┐
│ the forge             │           │ the forge             │
│ 3 bots · 41 messages  │           │ ┌───────────────────┐ │
│ ┌───────────────────┐ │           │ │  [sigil: AN]      │ │
│ │ ▣ Anvil        →  │ │           │ │  Anvil            │ │
│ └───────────────────┘ │           │ │  "no, that's wrong"│ │
│ ┌───────────────────┐ │           │ └───────────────────┘ │
│ │ ▣ Archivist    →  │ │           │ ○ ○ ○  other bots     │
│ └───────────────────┘ │           └───────────────────────┘
```

**A kept.** A workshop's bench is a row of tools you can see at once and grab — a carousel
of one hero forces you through the others, and a test bot could not be told from the one
you use daily. A is the honest shape of "your bots", and it also reads instantly on an
empty bench (one line + the strike action).

**2. The strike (new bot)** — a pushed screen, deliberately modal in feel: a name field,
a "how should it think" text area, then a row of temperament chips (Blunt · Warm · Wry ·
Clinical · Theatrical), then the hammer. Filled prompts get a small "use a sketch" row of
three starting points so the screen is never a blank wall.

**3. The conversation** — pushed from a plate or from Sparks. Header: sigil + name +
temperament, a back chevron drawn on the left. Messages scroll; the bot's text streams in
under a quench-colored "working" line; the composer is pinned above the keyboard with an
ember send circle. Long-press a bot message → copy. Empty conversation shows the bot's own
greeting in its voice, not a placeholder.

**4. Sparks** — the gallery. A single column of cast-metal plates, each identified by its
struck monogram and labelled by what it's for ("push back on my plans", "name the thing I'm avoiding"). Tapping
one forges a copy onto your bench and drops you into the conversation.

**5. You** — account, bots forged, messages traded, the sign-out and delete-account rows a
store requires, and one honest line about what the app sends where.

## The signature moment

**The Strike.** On "Strike the hammer", the new bot's plate rises at heat: a graphite plate
holds a bright ember core that swells, the hammer lands, sparks fly out in a short arc, and
the plate *cools* — the ember core cools from white-hot through orange to the bot's own
cooled-steel face, the name letters pressing in as it settles. One success haptic at the
hammer landing. ~1.2s total, plays once, then the app slides into the new bot's chat.

It is the one place the app spends motion; everywhere else is quiet. Trigger: strike a new
bot from the forge, or clone a spark.

## One celebration

Trading the **10th message** with any bot earns that bot's "tempered" mark — a small brass
badge that stamps onto its plate once, with a success haptic, and stays.

## What makes ChatForge unmistakable

Every bot in it looks like a piece of metal you made: plates with cooled-steel edges, an
ember core that only glows on the one you talked to most recently, and a strike you can hear
yourself landing — no chat app in the store looks like a workshop.
