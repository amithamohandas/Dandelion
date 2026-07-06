/* =================================================================
   CONTENT — every word in the universe lives here.
   Edit this file to make the universe tell your story.
   ================================================================= */
window.CONTENT = (() => {

/* ---------- the six worlds ----------------------------------- */
const PROJECTS = [
  {
    id: 'brickwright',
    name: 'Brickwright',
    world: 'the sideways world',
    kind: 'Tangible play system',
    tagline: 'A LEGO machine kit where inventions build themselves.',
    role: 'Creative technologist · concept, mechanics, electronics',
    rule: 'On this planet gravity pulls sideways — bricks drift, find each other, and quietly assemble into machines.',
    skills: ['rapid-prototyping', 'physical-computing', 'product-design'],
    pos: [0.16, 0.30],
    hue: '#E8B44A',
    sections: [
      ['story',
       `It began with a box of LEGO on my desk that I kept "for thinking". I noticed that when I was stuck on a hard problem, my hands would start building before my head had decided anything. Brickwright grew from that observation: what if a construction kit didn't wait for a plan?`,
       `I designed a small family of motorised bricks — a heartbeat brick, a listening brick, a stubborn brick that refuses to turn — that snap into ordinary LEGO and give any build a temperament.`],
      ['challenge',
       `Kits usually teach obedience: follow the manual, get the picture on the box. I wanted the opposite — a kit that rewards wandering. The hard part was making electronics feel as forgiving as bricks. Nothing could need a manual, a login, or a correct answer.`],
      ['process',
       `I spent weeks watching children (and, more revealingly, adults) play. The best moments were always accidents — a wheel mounted sideways, a gear train that went nowhere beautiful. So the bricks were redesigned around accidents: every wrong connection still does something, it just does something unexpected.`],
      ['experiments',
       `Thirty-one prototype bricks. A walking table. A machine whose only job was to slowly knock itself over. One memorable failure: a "shy brick" that stopped moving when watched — technically flawless, emotionally devastating to five-year-olds. It was retired with honours.`],
      ['prototype',
       `The final kit is nine bricks, a cloth bag, and no instructions — only a small storybook of machines that might exist. Motors run at hand-speed so builds feel alive rather than robotic. Everything survives being dropped, chewed, and argued over.`],
      ['outcome',
       `Play sessions ran three times longer than with a conventional kit, and — the number I'm proudest of — the phrase "I wonder what happens if" was said 11 times per hour. Machines were named, given bedtimes, and introduced to grandparents.`],
      ['reflection',
       `Brickwright taught me that the best interface is a temperament. People don't fall in love with features; they fall in love with behaviour. I've designed everything differently since.`]
    ]
  },
  {
    id: 'ripple',
    name: 'Ripple',
    world: 'the listening water',
    kind: 'Museum interaction wall',
    tagline: 'A wall that turns every touch into a constellation.',
    role: 'Interaction designer · concept, prototyping, on-site tuning',
    skills: ['interaction-design', 'creative-coding', 'research'],
    rule: 'Here every gesture leaves rings in the world — and where rings meet, stars are born.',
    pos: [0.36, 0.16],
    hue: '#7FB6E8',
    sections: [
      ['story',
       `A science museum asked for "something interactive" for a long corridor people hurried through. I kept thinking about how invisible interaction is — you tap, something happens, and the in-between is lost. Ripple makes the in-between the whole show.`,
       `Touch the wall and a slow ring spreads out. Where your ring crosses someone else's, a star forms and stays. Strangers who never spoke leave constellations together.`],
      ['challenge',
       `A corridor is the worst room in any museum: people are in transit, hands full, attention gone. The piece had to work in four seconds for a passer-by, and reward twenty minutes for anyone who stayed. It also had to survive two thousand school children a week.`],
      ['process',
       `I prototyped with a projector, a sheet of paper, and my own shadow before writing a line of production code. The breakthrough was slowing everything down: rings that spread at walking pace made people walk beside them — the corridor's weakness became its mechanic.`],
      ['experiments',
       `Versions where rings bounced, versions with sound only, a competitive version (deleted within a day — points poisoned the kindness of it). The keeper was accidental: a bug made old stars twinkle when new rings passed through them, so the wall appeared to remember. The bug was promoted to a feature.`],
      ['prototype',
       `The final wall runs on a depth camera and a projection across eleven metres. Everything is drawn as soft light on dark blue — no interface, no text, no instructions. The only rule is physics you can guess in one touch.`],
      ['outcome',
       `Average dwell time in the corridor went from eleven seconds to over four minutes. The museum's favourite detail: at closing time, the day's constellations rise off the wall and become that night's sky on the entrance dome.`],
      ['reflection',
       `Ripple convinced me that interaction design is choreography for strangers. You aren't designing what people do — you're designing what happens between them.`]
    ]
  },
  {
    id: 'lumenfield',
    name: 'Lumen Field',
    world: 'the world that answers',
    kind: 'Responsive light & sound installation',
    tagline: 'A dark room where light learns to follow you.',
    role: 'Installation designer · spatial concept, electronics, sound',
    skills: ['installation-design', 'creative-technology', 'electronics'],
    rule: 'Nothing here moves first. The world only answers — light for motion, sound for stillness.',
    pos: [0.62, 0.13],
    hue: '#B79FE8',
    sections: [
      ['story',
       `Lumen Field is a room of forty standing lights, each with its own ear and its own opinion. Walk through and the nearest lights lean their glow toward you, whisper a low tone to their neighbours, and the room slowly becomes a conversation about where you are.`,
       `Stand perfectly still and something rarer happens: the lights dim, and the room begins to hum a chord it saves for people who wait.`],
      ['challenge',
       `Responsive installations often feel like security systems — sensor sees you, thing triggers, done. I wanted response with manners: reaction that felt like being noticed by something gentle, not detected by something vigilant.`],
      ['process',
       `Each light became an independent creature with a tiny microcontroller, a proximity sense, and a voice. No central computer, no script. The room's behaviour emerges from forty small politenesses — a light never speaks until its neighbour finishes. I tuned that etiquette for weeks like tuning an orchestra.`],
      ['experiments',
       `A version where lights fled from people (visitors described it as "haunted", which was fair). A version driven by heartbeat sensors — magical, but wiring strangers to a room needs more consent than an installation should ask for. Stillness turned out to be the most honest sensor of all.`],
      ['prototype',
       `Forty birch-and-paper lanterns on brass stems, each carrying a custom board I designed and soldered — a proximity sensor, a small speaker, and a radio for gossiping with neighbours. Setup anywhere in under a day; the room learns its own shape on first boot.`],
      ['outcome',
       `Visitors stayed an average of nine minutes in what is, technically, an empty room. Several came back with other people, just to watch the room greet them. One reviewer wrote that it was "like being remembered by a place." That sentence is the whole project.`],
      ['reflection',
       `Lumen Field taught me that responsiveness isn't speed — it's tact. A system that answers instantly feels mechanical; one that answers considerately feels alive.`]
    ]
  },
  {
    id: 'wayfinder',
    name: 'Wayfinder',
    world: 'the rainy city',
    kind: 'Transit experience redesign',
    tagline: 'A bus system redesigned around the people waiting in the rain.',
    role: 'UX designer & researcher · research, service design, pilot',
    skills: ['ux-design', 'research', 'product-design'],
    rule: 'It always rains a little here — and the roads quietly redraw themselves around whoever is walking.',
    pos: [0.84, 0.28],
    hue: '#8FCBB7',
    rain: true,
    sections: [
      ['story',
       `My city's buses were fine. The experience of catching one was not. Wayfinder started the day I watched a woman in the rain let three buses pass because she couldn't tell which one was hers — every app answered questions she wasn't asking.`,
       `So I stopped designing screens and started designing the wait: the stop, the sign, the walk, the small anxieties in between.`],
      ['challenge',
       `Transit UX fails quietly and personally — a missed bus never files a bug report. The brief I gave myself: a stranger with wet hands, seven percent battery, and thirty seconds should always know three things — where I am, which bus is mine, and how long I truly have.`],
      ['process',
       `Six weeks of riding buses with a notebook. Interviews at stops, in the rain, on purpose. I mapped the journey's emotional weather and found the pain was never the ride — it was the not-knowing before it. Every design decision afterwards had to survive one question: does this help someone at a wet bus stop?`],
      ['experiments',
       `Paper signs taped to real stops (with permission, mostly). A countdown that spoke in honest language — "long enough to buy coffee" beat "7 min" in every test. A prototype that let the stop itself glow the colour of the next arriving line, visible from down the street through the rain.`],
      ['prototype',
       `The pilot paired one redesigned stop with a deliberately tiny app: one screen, offline-first, that answers only the three questions. The signature interaction — hold your phone up and your route draws itself on the real street, roads reorganising around you like water finding a path.`],
      ['outcome',
       `In the pilot neighbourhood, missed transfers fell by a third, and complaints about "confusing service" dropped almost to zero — with identical buses on identical schedules. Nothing about the system changed except how it felt to stand inside it.`],
      ['reflection',
       `Wayfinder is the least glamorous world in this universe and the one that changed me most. Good UX isn't delight — it's mercy. Delight is what you feel when a system is merciful.`]
    ]
  },
  {
    id: 'seedling',
    name: 'Seedling',
    world: 'the garden of algorithms',
    kind: 'Generative art toolkit',
    tagline: 'A creative-coding garden where programs grow like plants.',
    role: 'Creative coder · language design, visuals, workshops',
    skills: ['creative-coding', 'interaction-design', 'creative-technology'],
    rule: 'Code planted here doesn\'t run — it grows. Every algorithm is a seed, and the landscape is its bloom.',
    pos: [0.30, 0.47],
    hue: '#9FD68A',
    sections: [
      ['story',
       `Seedling is a tiny programming language for people who think they hate programming. You don't write a program — you plant one. A seed is three or four words: <i>lean toward light, branch when tired, bloom at the edge.</i> The garden does the rest, slowly, visibly, while you watch.`],
      ['challenge',
       `Creative coding tools promise play and deliver syntax errors. The first five minutes decide everything. I wanted a language where the very first thing a beginner types produces something alive — and where there is no such thing as a broken program, only a strange plant.`],
      ['process',
       `I designed the language backwards: first the feelings (patience, surprise, tending), then the visuals, then the grammar. Every keyword was tested on non-programmers — if anyone asked "what does this mean?", the word was composted and a better one grown.`],
      ['experiments',
       `A version with loops and variables — beginners flinched on sight; removed. Weather was added instead of a debugger: if your plant grows oddly, you don't inspect it, you change the rain. My favourite discovery came from a nine-year-old who planted the same seed forty times to prove no two plants matched. She was right. It became the opening demo.`],
      ['prototype',
       `Seedling runs in the browser, keyboard optional — seeds can be assembled from word-petals by touch. Gardens are shareable as tiny links, and any plant can be traced backwards, petal by petal, to the words that grew it.`],
      ['outcome',
       `Used in workshops with artists, school groups, and one very sceptical philosophy department. The moment that repeats every session: someone's plant does something they didn't intend, and instead of "it's broken" they say "look what it's doing." That sentence is the entire pedagogy.`],
      ['reflection',
       `Seedling taught me that the distance between "error" and "surprise" is emotional, not technical. Tools decide which one people feel. I try to build tools that choose surprise.`]
    ]
  },
  {
    id: 'tinkerbloom',
    name: 'Tinkerbloom',
    world: 'the mended meadow',
    kind: 'Kinetic e-waste sculpture series',
    tagline: 'Mechanical flowers grown from dead electronics.',
    role: 'Hardware artist · mechanisms, circuits, fabrication',
    skills: ['electronics', 'physical-computing', 'rapid-prototyping'],
    rule: 'Beneath this ground old circuits still carry light — and where a trace glows, a machine-flower blooms.',
    pos: [0.70, 0.44],
    hue: '#E89A6B',
    sections: [
      ['story',
       `Tinkerbloom began at a recycling centre, holding a motherboard that had been someone's whole world for five years. E-waste is the only garbage that used to be magic. I wanted to give it a retirement rather than a grave.`,
       `Each sculpture is a flower whose petals are harvested circuit boards, whose stem is salvaged copper, and whose nervous system still works: they bloom when the sun rises and close when it sets, powered by the day.`],
      ['challenge',
       `Making dead electronics move again is easy; making them graceful is not. A stepper motor's idea of blooming is violent. The mechanical challenge was slowness — a petal that takes twenty minutes to open, driven by parts designed to spin fast and obey instantly.`],
      ['process',
       `I dissected flowers with the same care I'd dissect a laptop, and laptops with the care I'd give a flower. The unfolding geometry came from tulips; the drive train from dismantled DVD trays, whose motors are quiet, plentiful, and born knowing how to open slowly.`],
      ['experiments',
       `Petals from phone screens (beautiful, sharp — vetoed by my own fingers). A pollinator prototype: a tiny wandering robot that visits each flower and carries a static charge between them, so the meadow needs its bee. It stayed. Failures rusted into the garden as compost sculptures — nothing wasted, not even the mistakes.`],
      ['prototype',
       `The current meadow is eleven flowers and one bee on a copper-etched base. Under the ground, the original circuit traces are extended in etched brass and genuinely carry the power — the roots aren't decorative; the garden really does feed through them.`],
      ['outcome',
       `Exhibited twice; adopted permanently by the recycling centre where it began, blooming in their front window on the energy of their own skylight. Visitors keep asking the same question — "wait, is that MY old phone?" — which is exactly the question the piece wants asked.`],
      ['reflection',
       `Tinkerbloom taught me reverence for hardware. Software forgets; objects remember. Everything we make is going to outlive our attention to it — so it should be worth meeting again.`]
    ]
  }
];

/* ---------- skills as constellations -------------------------- */
/* pts are small [x,y] offsets (unit-ish space, scaled at draw). */
const SKILLS = [
  { id:'interaction-design', name:'Interaction Design',  pos:[0.47,0.10], pts:[[0,0],[1.3,0.5],[2.2,-0.3],[3.1,0.7],[4.0,0.1]] },
  { id:'creative-coding',    name:'Creative Coding',     pos:[0.20,0.14], pts:[[0,0],[0.9,-0.8],[2.0,-0.6],[2.6,0.4],[1.5,0.9]] },
  { id:'physical-computing', name:'Physical Computing',  pos:[0.09,0.48], pts:[[0,0],[1.1,0.4],[2.3,0.2],[3.0,-0.7]] },
  { id:'electronics',        name:'Electronics',         pos:[0.88,0.10], pts:[[0,0],[0.8,0.9],[1.8,1.1],[2.4,0.3],[1.6,-0.4]] },
  { id:'rapid-prototyping',  name:'Rapid Prototyping',   pos:[0.06,0.20], pts:[[0,0],[1.2,0.3],[1.9,-0.6],[3.0,-0.2]] },
  { id:'ux-design',          name:'UX Design',           pos:[0.94,0.44], pts:[[0,0],[-1.1,0.6],[-2.2,0.3],[-3.0,1.0]] },
  { id:'product-design',     name:'Product Design',      pos:[0.52,0.34], pts:[[0,0],[1.0,0.7],[2.1,0.5],[2.7,-0.5]] },
  { id:'installation-design',name:'Installation Design', pos:[0.75,0.06], pts:[[0,0],[1.0,-0.5],[2.2,-0.2],[3.2,0.4]] },
  { id:'research',           name:'Research',            pos:[0.60,0.53], pts:[[0,0],[1.2,-0.4],[2.0,0.5],[3.2,0.2]] },
  { id:'creative-technology',name:'Creative Technology', pos:[0.42,0.56], pts:[[0,0],[-1.0,0.7],[-0.2,1.4],[0.9,0.9],[0.6,-0.2]] }
];

/* ---------- the astronomer's thoughts (about me) --------------- */
const THOUGHTS = [
  `I've always wondered why some interactions make people smile.`,
  `I like building prototypes because they answer questions words cannot.`,
  `Technology becomes magical when people forget it's there.`,
  `My favourite projects begin with asking "what if?"`,
  `I believe curiosity is the best design tool.`,
  `I don't design screens. I design experiences.`,
  `Every one of these planets started as a single star — a note, a sketch, a "hm."`,
  `I solder the way some people journal.`,
  `The gap between hardware and software is where I like to live.`,
  `If a five-year-old and a grandmother both smile at it, ship it.`
];

/* ---------- shooting star: unfinished ideas -------------------- */
const IDEAS = [
  { t:`A doorbell that learns the knock of everyone you love`, s:`Prototyped on a breadboard. It recognised my mother 94% of the time. It recognised the postman as my mother 11% of the time.` },
  { t:`An umbrella that hums when rain is nine minutes away`, s:`The forecast API was willing; the umbrella's battery was not. One perfect rainy demo, then silence.` },
  { t:`Sticky notes that fade unless you re-read them`, s:`Thermochromic ink experiment. Philosophically sound, chemically stubborn.` },
  { t:`A museum label that only appears when two people read it together`, s:`Worked beautifully. No museum has been brave enough yet. The prototype waits.` },
  { t:`A keyboard where the spacebar is very slightly warm`, s:`No reason. It just felt kind. My most-missed dead prototype.` },
  { t:`Wind chimes tuned to your unread emails`, s:`The healthy inbox sounded lovely. Mine sounded like a hailstorm. Project archived for my own protection.` }
];

/* ---------- eclipse: the hidden process constellation ---------- */
const ECLIPSE_NOTES = [
  `first sketches are always in pencil.\npixels come later — they're too confident.`,
  `failure count, honestly kept:\n47 dead prototypes. each one taught cheaper than school.`,
  `my process, in four words:\nwonder, build, watch, repeat.`,
  `every project has one week\nwhere it is definitely garbage.\nthe trick is knowing the week ends.`,
  `I test with real people early —\npoliteness is the enemy of good research.`,
  `notebooks: 23 filled.\nthe ideas that survive are the ones\nI keep redrawing without meaning to.`
];

/* ---------- artifacts orbiting the observatory ------------------ */
const ARTIFACTS = [
  { id:'brick',   project:'brickwright', label:'a stubborn brick',    line:'from Brickwright\'s first machine — it still refuses to turn left' },
  { id:'node',    project:'ripple',      label:'a captured ripple',   line:'the first star two strangers ever made on the Ripple wall' },
  { id:'crystal', project:'lumenfield',  label:'a lantern shard',     line:'paper and light from Lumen Field — it still hums if you wait' },
  { id:'ticket',  project:'wayfinder',   label:'a bus ticket',        line:'route 7, the rainy day Wayfinder began' },
  { id:'flower',  project:'seedling',    label:'a pressed algorithm', line:'the first plant Seedling ever grew — seed: "lean, branch, bloom"' },
  { id:'circuit', project:'tinkerbloom', label:'a retired circuit',   line:'a Tinkerbloom petal — someone\'s whole world for five years' }
];

/* ---------- hidden galaxy: side projects ------------------------ */
const SIDE_PROJECTS = [
  { id:'dandelion', name:'dandelion sky', kind:'an interactive poem',
    body:`Blow a dandelion apart — with your cursor, or your actual breath through the microphone — and its seeds become stars. Draw constellations between them and they sing. Fold the whole sky into a link and gift it to someone. My quietest project, and the one people write to me about.`,
    link:'dandelion.html' },
  { id:'orrery', name:'pocket orrery', kind:'a mechanical toy',
    body:`A solar system the size of a matchbox, hand-filed brass gears, wound like a watch. One full wind is one Earth year. Utterly useless. Completely necessary.` },
  { id:'stampsynth', name:'stamp synthesizer', kind:'a musical experiment',
    body:`Rubber stamps that print sound: stamp shapes onto paper, feed the paper through a scanner, and a small program plays your page. Children compose orchestras. Adults stamp very carefully and make worse music — there's a lesson in that.` },
  { id:'ghostlamp', name:'ghost lamp', kind:'a gentle haunting',
    body:`A lamp that remembers the last hour of light it saw and replays it when the room is empty. Made after moving away from a home I loved. Not for sale, ever.` }
];

/* ---------- the firefly's secret -------------------------------- */
const FIREFLY_SECRET = `you followed a firefly. of course you did.\nyou and I would get along — my email is in the paper boat.`;

/* ---------- résumé (found in the paper boat) --------------------- */
const RESUME_HTML = `
  <p><i>Hello, patient traveller. You filled a pond, launched a boat, and unfolded it. This is exactly the kind of person I make things for.</i></p>
  <h3>who I am</h3>
  <p><b>Amitha Mohandas</b> — creative technologist &amp; interaction designer. I build playful systems across hardware and software: installations, tangible interfaces, generative tools, and the occasional mechanical flower.</p>
  <h3>what I do</h3>
  <ul>
    <li>Interaction &amp; UX design — research through pilots, prototypes over decks</li>
    <li>Creative coding — generative visuals, playful tools, real-time graphics</li>
    <li>Physical computing &amp; electronics — sensors, custom boards, kinetic mechanisms</li>
    <li>Installation design — responsive spaces that answer with good manners</li>
  </ul>
  <h3>how I work</h3>
  <p>I prototype early and in front of real people. I keep honest failure counts. I believe wonder and usability are the same discipline practised at different volumes.</p>
  <h3>find me</h3>
  <p>Write to me at <a href="mailto:amithamdas333@gmail.com">amithamdas333@gmail.com</a> — a full, boring, well-behaved PDF of this letter exists and is yours for the asking.</p>
  <p class="sig">— Amitha</p>
`;

/* ---------- starflowers left by earlier travellers --------------- */
/* deterministic seeds so every visitor inherits the same memory;
   new flowers are kept in this browser's localStorage.
   (wire a tiny backend later if you want a truly shared sky.)   */
const FLOWER_SEEDS = [
  { x:0.08, y:0.09, c:'#E8A9A0', n:6, r:7 },  { x:0.23, y:0.06, c:'#B79FE8', n:5, r:6 },
  { x:0.44, y:0.04, c:'#E8C87E', n:8, r:8 },  { x:0.58, y:0.07, c:'#8FCBB7', n:5, r:6 },
  { x:0.77, y:0.05, c:'#E8A9A0', n:7, r:7 },  { x:0.92, y:0.08, c:'#9FD68A', n:6, r:6 },
  { x:0.15, y:0.60, c:'#E8C87E', n:5, r:6 },  { x:0.51, y:0.62, c:'#B79FE8', n:6, r:7 },
  { x:0.86, y:0.58, c:'#8FCBB7', n:7, r:6 },  { x:0.68, y:0.63, c:'#E8A9A0', n:5, r:5 },
  { x:0.33, y:0.64, c:'#9FD68A', n:8, r:7 },  { x:0.97, y:0.30, c:'#E8C87E', n:6, r:6 }
];

/* ---------- ambient whisper lines -------------------------------- */
const WELCOME = [
  `welcome to my universe of curiosity.`,
  `every project begins as a tiny idea.`
];

return { PROJECTS, SKILLS, THOUGHTS, IDEAS, ECLIPSE_NOTES, ARTIFACTS,
         SIDE_PROJECTS, FIREFLY_SECRET, RESUME_HTML, FLOWER_SEEDS, WELCOME };
})();
