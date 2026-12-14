// ─────────────────────────────────────────────────────────────
//  ✏️  THIS IS THE FILE TO EDIT.
//  Everything people read on the site lives here.
//
//  The site is an art festival on a few small islands. Visitors arrive by
//  ferry, pick up a festival passport at the info stand, say what they came
//  to see (their "interests"), and the stand circles the matching works on
//  their map. Each exhibit they visit stamps the passport. At the post office
//  they get their film developed and send a postcard with what they found.
//
//  Sections below:
//    site          name, tagline, contact
//    places        the five buildings on the map
//    caseStudies   the exhibits in the museum
//    interests     what a visitor can say they came to see, and where the proof is
//    looks         the avatar builder options
//    curiosities   little things to photograph on the disposable camera
// ─────────────────────────────────────────────────────────────

export const site = {
  name: 'Veronika Hniličková',
  shortName: 'Veronika',
  tagline: 'Senior Product Designer & Experience Lead',
  email: 'you@example.com', // TODO: real address
  linkedin: 'https://www.linkedin.com/', // TODO: real profile
  cv: '#', // TODO: link to the CV PDF
  oldPortfolio: 'https://hniv00.github.io/portfolio/',
};

// ── Places ───────────────────────────────────────────────────
//   kind: stand | museum | drop | chimney | post   (what gets drawn)
//   x, y: where it stands (world is 2000 × 1620; y is the building's front edge)
//   area: small label above the panel title
export const places = [
  {
    id: 'stand',
    area: 'The harbour',
    kind: 'stand',
    x: 1000,
    y: 1385,
    color: '#f5a623',
    title: 'Festival info',
  },
  {
    id: 'museum',
    area: 'Museum island',
    kind: 'museum',
    x: 470,
    y: 900,
    color: '#f7d046',
    title: 'Museum',
    body: `<p>Four exhibits, newest first. Each ticket gets you in; tear off the stub and keep it in your passport.</p>`,
  },
  {
    id: 'cv',
    area: 'Terrace island',
    kind: 'drop',
    x: 1030,
    y: 520,
    color: '#86c9ee',
    title: 'CV',
    stamp: true,
    body: `
      <p>Like rice terraces: one step at a time, each a little higher than the last.</p>
      <p>I'm a senior product designer and experience lead. I bring design foundations and
         evidence-based practice to complex products, from enterprise analytics and national eGov
         services to banking and accessible consumer apps.</p>
      <h3>Experience</h3>
      <ol class="timeline">
        <li data-interests="leadership mentoring">
          <span class="when">Jul 2026 – now</span>
          <strong>Experience Lead CZ/SK</strong>
          Ciklum · representing the Experience service line in the Czech and Slovak delivery centre,
          leading and growing a team of designers
        </li>
        <li>
          <span class="when">[years] – now</span>
          <strong>Senior Product Designer</strong>
          Ciklum · UX on client programmes, from discovery to design systems
          <ul>
            <li><strong>Ad-intelligence analytics platform</strong> (Oct 2025 – now)</li>
            <li><strong>National eGov justice portal</strong> (Oct 2024 – Sep 2025)</li>
            <li><strong>Nordic challenger bank</strong> (Jan 2022 – Jul 2024)</li>
          </ul>
        </li>
        <li>
          <span class="when">[years]</span>
          <strong>React JS Developer</strong>
          [Company] · my developer years, which is why I talk to engineers in their language
        </li>
        <li>
          <span class="when">[years]</span>
          <strong>UX Designer, Monfit</strong>
          [one line]
        </li>
      </ol>
      <h3>Education</h3>
      <ol class="timeline">
        <li>
          <span class="when">– 2024</span>
          <strong>[Degree], Tomas Bata University in Zlín</strong>
          Thesis project: Mingly, an accessible dating platform (it's in the museum)
        </li>
      </ol>
      <h3>Toolbox</h3>
      <ul class="pills">
        <li>Product strategy</li><li>UX research</li><li>Design systems</li><li>DesignOps</li>
        <li>Service design</li><li>Accessibility (WCAG 2.2)</li><li>A/B testing</li><li>Usability testing</li>
        <li>Facilitation</li><li>Lovable · Claude · ChatGPT · Gemini · Figma AI</li>
      </ul>`,
  },
  {
    id: 'talks',
    area: 'Smelter island',
    kind: 'chimney',
    x: 1585,
    y: 275,
    color: '#f2552c',
    title: 'Talks & workshops',
    stamp: true,
    body: `
      <p>An old copper smelter turned art space, and the place where I share what I've learned.</p>
      <ul class="events">
        <li data-interests="speaking ai accessibility"><span class="tag">Talk</span><strong>Designing for Everyone, Especially the Bots</strong><small>Design Matters Tokyo · main stage · Nov 2026</small></li>
        <li data-interests="facilitation ai speaking"><span class="tag">Session</span><strong>Agent Experience (AX): a discussion session I led</strong><small>UXcamp Europe, Berlin · May 2026</small></li>
        <li data-interests="mentoring speaking accessibility"><span class="tag">Lectures</span><strong>Accessibility · Designer–developer collaboration</strong><small>Prague University of Economics and Business (VŠE) · spring 2025</small></li>
        <li data-interests="facilitation"><span class="tag">Workshops</span><strong>Community design evenings</strong><small>Prague · [years, topics]</small></li>
      </ul>
      <p>Want me to speak or run a workshop with your team? Send a postcard from the post office.</p>`,
  },
  {
    id: 'post',
    area: 'Postbox island',
    kind: 'post',
    x: 1200,
    y: 1065,
    color: '#ef5a98',
    title: 'Post office',
  },
];

// ── Case studies (the museum's exhibits) ─────────────────────
//   sections[].interests  which interests this part proves; it gets
//                         highlighted for visitors who came for them
export const caseStudies = [
  {
    id: 'adintelligence',
    short: 'Ad data', // on the passport stamp
    title: 'Advertisement data analytics platform',
    year: '2025 – now',
    role: 'Senior Product Designer',
    tags: ['Research', 'Design system', 'Product strategy'],
    color: '#f5a623',
    image: 'assets/projects/ai-hero.webp',
    imageAlt: 'A laptop in a pool of light showing the analytics platform\'s search screen',
    link: 'https://hniv00.github.io/portfolio/adintelligence.html',
    oneLiner: 'Moving a powerful but assumption-driven enterprise platform toward research-led product design.',
    sections: [
      {
        title: 'The situation',
        html: `<p>An enterprise ad-intelligence platform where customers track competitor spend and monitor ad airings across huge datasets. It grew feature by feature, with direction set largely on assumption and no shared design system underneath.</p>`,
      },
      {
        title: 'A one-month diagnostic',
        interests: ['leadership', 'ai'],
        html: `<p>Across product, design and intelligent automation: stakeholder and customer interviews, a UX/UI audit, proto-personas, journey maps and design visions. The result was a prioritised set of recommendations and a product North Star for the year.</p>`,
      },
      {
        title: 'Research instead of opinions',
        interests: ['research', 'data'],
        html: `<p>15 in-depth interviews across both customer segments and a survey with 19 respondents. Now I'm testing the core persona hypothesis (deep-analysis users vs. quick-answer users) and finding the outliers that don't fit it.</p>`,
      },
      {
        title: 'The first design system',
        interests: ['design-system'],
        html: `<p>Foundations, tokens and a documented component library, plus a lightweight DesignOps workflow. Engineering uses it today.</p>`,
      },
    ],
  },
  {
    id: 'nordic',
    short: 'Nordic bank', // on the passport stamp
    title: 'Nordic banking system',
    year: '2022 – 2024',
    role: 'Lead UX Designer (sole designer)',
    tags: ['Fintech', 'A/B testing', 'Accessibility'],
    color: '#86c9ee',
    image: 'assets/projects/nb-hero.webp',
    imageAlt: 'A phone showing the bank\'s mobile site, lying on a round peach table',
    link: 'https://hniv00.github.io/portfolio/nordic-bank.html',
    oneLiner: 'From “no web designer” to a bank that designs, tests and decides with users and data.',
    sections: [
      {
        title: 'The situation',
        interests: ['fintech', 'leadership'],
        html: `<p>A digital-first mortgage and savings bank in three Nordic markets. I joined as its first dedicated web UX designer: no digital design foundations, portals that looked nothing like the websites, and a proposition people misunderstood.</p>`,
      },
      {
        title: 'Foundations that scaled',
        interests: ['design-system'],
        html: `<p>A mobile-first visual system and component library, moved to Figma. When the bank acquired another bank, we cloned the system for the new brand with little effort.</p>`,
      },
      {
        title: 'Experiments from zero',
        interests: ['experiments', 'data'],
        html: `<p>The company's first A/B tests, behavioural analytics with Microsoft Clarity, and a redesigned mortgage calculator tested in Useberry before production. Test-before-ship became the norm.</p>`,
      },
      {
        title: 'Accessibility Summer',
        interests: ['accessibility'],
        html: `<p>A full accessibility audit of the public sites, prioritised with the team into a backlog developers cleared over six months. For the 60+ sub-brand I researched how older adults experience digital services.</p>`,
      },
      {
        title: 'Closing the loop with users',
        interests: ['research', 'facilitation'],
        html: `<p>Usability tests, satisfaction surveys over months, and a shared insights page for department managers. The finding for leadership: much of the dissatisfaction came from communication with bankers and support, not the interface. I also coached content editors, support and marketing.</p>`,
      },
    ],
  },
  {
    id: 'egov',
    short: 'eGov', // on the passport stamp
    title: 'Online eGovernmental portal',
    year: '2024 – 2025',
    role: 'Senior UX Designer',
    tags: ['GovTech', 'Service design', 'RTL design system'],
    color: '#f2552c',
    image: 'assets/projects/gov-hero.webp',
    imageAlt: 'Two people in silhouette discussing a service blueprint on a large screen',
    link: 'https://hniv00.github.io/portfolio/egov-justice.html',
    oneLiner: 'Architecting the UX for a national justice system going fully digital.',
    sections: [
      {
        title: 'The situation',
        interests: ['govtech'],
        html: `<p>A Middle Eastern ministry brought its entire justice system online: digital court processing, national digital identity and fully remote legal services, up to digitally conducted marriages. More than one vendor worked on the portal.</p>`,
      },
      {
        title: 'No screens before the blueprint',
        interests: ['service-design'],
        html: `<p>Service mapping, role modelling and edge-case analysis came first. I produced hybrid system-and-journey maps for multi-role workflows, where outside professionals, citizens and court staff act inside the same case.</p>`,
      },
      {
        title: 'Online marriage',
        interests: ['service-design'],
        html: `<p>Dual-party digital-identity verification, secure document submission and asynchronous judicial approvals turned a paper-heavy, in-person process into a remote service that keeps its legal weight.</p>`,
      },
      {
        title: 'A right-to-left design system',
        interests: ['design-system'],
        html: `<p>With another design team: Arabic typography, grid and fully mirrored components.</p>`,
      },
      {
        title: 'Working across vendors and cultures',
        interests: ['facilitation'],
        html: `<p>Aligning on direction with the other vendor, translating UX rationale into business value and adapting to different business etiquettes, while keeping the end user in the room.</p>`,
      },
    ],
  },
  {
    id: 'mingly',
    short: 'Mingly', // on the passport stamp
    title: 'Mingly: inclusive dating app',
    year: '2023',
    role: 'Lead Product Designer & Researcher',
    tags: ['Accessibility', 'Rebrand', 'Non-profit'],
    color: '#a5a0f2',
    image: 'assets/projects/mg-hero.webp',
    imageAlt: 'A hand holding a phone with the Mingly app against a blue perforated wall',
    link: 'https://hniv00.github.io/portfolio/mingly.html',
    oneLiner: 'A research-led rebrand and redesign of a dating platform for people with disabilities, open to everyone.',
    sections: [
      {
        title: 'The situation',
        html: `<p>A Czech non-profit dating platform with about 3,000 users, 66% of them with a disability. The interface had real accessibility failings. Most disability-specific platforms segregate users; this one had to let everyone mix.</p>`,
      },
      {
        title: 'Research first',
        interests: ['research'],
        html: `<p>An audit, a user survey, dating-behaviour analysis and a competitor review. Key findings: people come for a serious relationship, want to describe their disability on their own terms, and 82% also use other dating apps.</p>`,
      },
      {
        title: 'Accessible by default',
        interests: ['accessibility', 'design-system'],
        html: `<p>A new name and identity, and a component library built to WCAG 2.2: contrast, type scale and touch targets.</p>`,
      },
      {
        title: 'Tested with the people it\'s for',
        interests: ['research', 'accessibility'],
        html: `<p>An interactive prototype tested with eight users with a range of disabilities. Membership went from three packages to two clear tiers, and the home page from cards to faster tiles.</p>`,
      },
      {
        title: 'A junior designer alongside',
        interests: ['mentoring'],
        html: `<p>I scoped work a junior designer could take on and supported them through it.</p>`,
      },
    ],
  },
];

// ── Interests ────────────────────────────────────────────────
//   at: where the proof is (case study ids, or 'cv' / 'talks')
//   TODO marks: evidence Veronika still wants to add
export const interestGroups = ['Craft', 'How I work', 'Industry'];
export const interests = [
  { id: 'research', group: 'Craft', label: 'UX research', at: ['adintelligence', 'mingly', 'nordic'] },
  { id: 'design-system', group: 'Craft', label: 'Design systems', at: ['adintelligence', 'nordic', 'egov', 'mingly'] },
  { id: 'service-design', group: 'Craft', label: 'Service design & journeys', at: ['egov'] },
  { id: 'experiments', group: 'Craft', label: 'Experiments & analytics', at: ['nordic'] },
  { id: 'accessibility', group: 'Craft', label: 'Accessibility', at: ['mingly', 'nordic', 'talks'] },
  { id: 'ai', group: 'How I work', label: 'Working with AI', at: ['talks', 'adintelligence'] }, // TODO: a hands-on project example
  { id: 'facilitation', group: 'How I work', label: 'Facilitation', at: ['talks', 'egov', 'nordic'] }, // TODO: client workshops
  { id: 'mentoring', group: 'How I work', label: 'Mentoring', at: ['cv', 'talks', 'mingly'] },
  { id: 'leadership', group: 'How I work', label: 'Leading teams & strategy', at: ['cv', 'adintelligence', 'nordic'] },
  { id: 'speaking', group: 'How I work', label: 'Talks', at: ['talks'] },
  { id: 'fintech', group: 'Industry', label: 'Fintech', at: ['nordic'] },
  { id: 'govtech', group: 'Industry', label: 'GovTech', at: ['egov'] },
  { id: 'data', group: 'Industry', label: 'Data platforms', at: ['adintelligence'] },
];

// ── Avatar builder ───────────────────────────────────────────
export const looks = {
  creature: [
    { id: 'bird', label: 'Bird' },
    { id: 'tanuki', label: 'Tanuki' },
    { id: 'deer', label: 'Deer' },
  ],
  hat: [
    { id: 'beanie', label: 'Beanie' },
    { id: 'straw', label: 'Straw hat' },
    { id: 'bucket', label: 'Bucket hat' },
    { id: 'band', label: 'Headband' },
  ],
  shoes: [
    { id: 'sneakers', label: 'Sneakers' },
    { id: 'geta', label: 'Geta' },
    { id: 'boots', label: 'Rain boots' },
    { id: 'none', label: 'Barefoot' },
  ],
  color: ['#ef5a98', '#2453c8', '#f5a623', '#2fa36b'],
};

// ── Curiosities ──────────────────────────────────────────────
//   Walk up and press E (or tap) to hear a line and snap a photo on the
//   disposable camera. Photos stay a surprise until the film is developed
//   at the post office.
//     photo.flaw     what went wrong with the shot: blur | flash | tilt | thumb | dark
//     photo.caption  written on the back of the print. ✏️ Make these yours.
export const curiosities = [
  {
    id: 'bikes', kind: 'bikes', x: 690, y: 960, name: 'Bike rental', action: 'bike',
    rentText: 'Here you go! Ride anywhere, even onto the ferry. Bring it back when you\'re done.',
    returnText: 'Thanks for bringing it back! Come ride again soon.',
    photo: { flaw: 'blur', caption: 'Took this while riding. Do not recommend.' },
  },
  {
    id: 'yellow-pumpkin', kind: 'pumpkin', x: 575, y: 1040, name: 'Yellow pumpkin',
    lines: ['A giant dotted pumpkin, sunbathing at the end of the pier.', 'You try to count the dots. You lose count at 43.'],
    photo: { flaw: 'thumb', caption: 'The pumpkin, and my thumb, also famous.' },
  },
  {
    id: 'red-pumpkin', kind: 'redPumpkin', x: 290, y: 965, name: 'Red pumpkin',
    lines: ['A red pumpkin full of holes. You peek inside and it echoes: hellooo!', 'Still echoing. Hellooo...'],
    photo: { flaw: 'flash', caption: 'Flash was on. The pumpkin is now white.' },
  },
  {
    id: 'heart-hut', kind: 'heartHut', x: 1240, y: 570, name: 'Heartbeat hut', burst: 'hearts',
    lines: ['Ba-dum. Ba-dum. Thousands of recorded heartbeats echo inside.', 'You could leave yours here too, someday.'],
    photo: { flaw: 'dark', caption: 'It was very dark in there. Trust me, it was moving.' },
  },
  {
    id: 'oni', kind: 'oni', x: 900, y: 1098, name: 'Friendly ogre',
    lines: ['This island is said to be the ogre island from an old tale.', 'This ogre just waves. You wave back.'],
    photo: { flaw: 'tilt', caption: 'He waved, I panicked.' },
  },
  {
    id: 'ogi-cat', kind: 'cat', x: 1300, y: 1080, color: '#f5a623', name: 'Island cat', burst: 'hearts',
    lines: ['Mrrp. The cat allows exactly one pat.', 'The cat is asleep now. Shh.'],
    photo: { flaw: 'blur', caption: 'The cat moved. Cats always move.' },
  },
  {
    id: 'port-cat', kind: 'cat', x: 770, y: 1430, color: '#8b8f99', name: 'Port cat', burst: 'hearts',
    lines: ['A grey cat waiting for the fishing boats. Mrow.', 'It blinks at you slowly. That means you\'re friends now.'],
    photo: { flaw: 'flash', caption: 'Mid-blink. Friendship confirmed.' },
  },
  {
    id: 'vending', kind: 'vending', x: 880, y: 1395, name: 'Vending machine',
    lines: ['Ka-chunk! A cold can of peach soda.', 'Ka-chunk! Hot milk tea, in a can, somehow.', 'Ka-chunk! Barley tea. Very refreshing.'],
    photo: { flaw: 'tilt', caption: 'A vending machine. I had a whole roll of film.' },
  },
  {
    id: 'lighthouse', kind: 'lighthouse', x: 1130, y: 1352, name: 'Red lighthouse',
    lines: ['The little red lighthouse. Its glass glows like a lantern at dusk.'],
    photo: { flaw: 'tilt', caption: 'The lighthouse was straight. I was not.' },
  },
  {
    id: 'torii', kind: 'torii', x: 1530, y: 990, name: 'Seaside gate',
    lines: ['You bow at the gate. A breeze rustles the olive groves.'],
    photo: { flaw: 'thumb', caption: 'A very respectful thumb.' },
  },
  {
    id: 'old-olive', kind: 'bigOlive', x: 1810, y: 880, name: 'Old olive tree',
    lines: ['This olive tree must be ancient.', 'You find a heart-shaped leaf. Lucky!'],
    photo: { flaw: 'dark', caption: 'Shot at sunset. Mostly sunset.' },
  },
];
