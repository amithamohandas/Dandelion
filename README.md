# A Universe of Curiosity

An interactive portfolio that is less a website and more a tiny living universe.
Visitors arrive at a floating observatory; every project is a planet with its own
impossible rule; skills are constellations; curiosity is the only navigation.

**Curiosity creates worlds.**

## Exploring

Everything is discoverable, but here is the field guide:

- **Planets** — click any planet (or the artifacts orbiting the observatory) to fly there.
  Each world has its own physics, soundscape, and story: Landing → Story → Challenge →
  Process → Experiments → Prototype → Outcome → Reflection → launch back into space.
- **Constellations** — hover them: each is a skill, and it reaches out to the planets it built.
- **The astronomer** — she's on the observatory balcony. Click her to hear her thoughts.
- **The great telescope** — click it to look *behind* you. There's a hidden galaxy of side
  projects there, including *dandelion sky* (`dandelion.html`), an interactive poem.
- **The moon** — it's draggable. Drag it over the lantern star for an eclipse; hidden
  process notes appear in the dark.
- **Shooting stars** — catch one to open the pocket of unfinished ideas.
- **The rainy city** — on Wayfinder, guide the rain with your cursor. Fill the pond.
  A paper boat will arrive, carrying a résumé.
- **Fireflies** — one of them is golden.
- **Starflowers** — after seeing every world, visitors plant a flower that stays in the sky.
- **In a hurry?** — the *star map* button (bottom right, or press `M`) reaches any
  project in one click.

The universe wakes up as you explore: stars brighten, windows light, the windmill turns,
satellites pass, the music grows richer.

## Structure

```
index.html        the stage and all DOM overlays
css/style.css     handcrafted storybook styling
js/content.js     ALL words live here — projects, thoughts, notes, résumé
js/audio.js       generative music box (WebAudio, no samples)
js/universe.js    the observatory scene: planets, moon, secrets
js/planets.js     six planet simulations, one impossible rule each
js/main.js        state machine, overlays, persistence
dandelion.html    a standalone interactive poem (side project)
```

No build step, no dependencies. Open `index.html`, or host it anywhere static
(GitHub Pages works as-is).

## Making it yours

Edit `js/content.js` — every project story, thought, hidden note, and the résumé
letter live there. Planet positions and colours are in each project's `pos`/`hue`.
Starflowers persist in `localStorage`; seed flowers (the "memory" of earlier
travellers) are in `FLOWER_SEEDS`. Wire a tiny backend there later if you want a
truly shared sky.

Sound is opt-in (top right). Motion respects `prefers-reduced-motion`.
