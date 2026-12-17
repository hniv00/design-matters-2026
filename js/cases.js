// ─────────────────────────────────────────────────────────────
//  The full case studies, shown as exhibits in the museum.
//  Text taken over unchanged from the old portfolio pages; edit it here.
//
//    headline, intro   the exhibit's opening (HTML: <em>, <strong>)
//    facts             the wall label: [label, value] pairs
//    heroCaption       small print under the big picture
//    parts             the rooms of the exhibit, each a list of blocks:
//      cards   short framed notes (title + text)
//      pull    one sentence, said big
//      work    a piece of work: kicker, title, paras, image { src, alt }
//              interests: highlights it for visitors who came for those
//      list    outcomes
//    learned           "What She learned", the closing note
// ─────────────────────────────────────────────────────────────

export const caseDetails = {
  adintelligence: {
    headline: "Raising a data analytics platform's design and strategy <em>maturity</em>.",
    intro: "An <strong>enterprise ad-intelligence platform</strong>, where customers track competitor spend, analyse market allocation and monitor ad airings across very large datasets. A powerful product that had grown feature by feature, with direction set largely on assumption and feedback, with no shared design system underneath. Veronika was brought in to raise its product design and strategy maturity, first through a focused one-month diagnostic, then an ongoing transformation.",
    facts: [["Sector", "Advertising · Media monitoring · Analytics"], ["Platform", "Enterprise SaaS · Desktop-first web application"], ["Scope", "Diagnostic · Research · Design system · Product strategy"], ["Duration", "Oct 2025 – Jul 2026"], ["Type", "Client project"]],
    heroCaption: "The visuals have been adapted to protect client confidentiality. All data shown is illustrative.",
    parts: [
      {
        title: "The challenge",
        blocks: [
          {
            type: 'cards',
            cards: [
              { title: "From assumption-driven decisions to real validation", html: "Product decisions were often based on internal assumptions or feedback from individual clients. The team had no regular way of checking whether those needs were shared by a wider group of users." },
              { title: "No scalable design foundation", html: "The interface had grown without a unifying system, creating inconsistency, friction and slow development." },
              { title: "Same data for different needs", html: "The same product had to serve two main personas: deep-analysis users and quick-answer users. This was a hypothesis that needed testing." },
            ],
          },
          { type: 'pull', html: "How do you design a product for someone who needs an answer in thirty seconds and someone who spends the afternoon digging into the data?" },
        ],
      },
      {
        title: "Some of what Veronika worked on",
        blocks: [
          {
            type: 'work',
            kicker: "Phase 1 · Oct–Nov 2025",
            title: "The first month",
            interests: ["leadership", "ai"],
            paras: [
              "Veronika spent her first month getting to know the product, its users and the team behind it. The assessment covered product strategy, design and opportunities for automation.",
              "She interviewed stakeholders and customers, audited the interface and mapped out user journeys. She also put together initial personas and explored different directions for the product.",
              "Together with the team, she helped define a product North Star for the following year and prioritise the changes needed to get there.",
            ],
            image: { src: "assets/projects/ai-work1.webp", alt: "UX audit, user journeys and recommendations" },
          },
          {
            type: 'work',
            kicker: "Research insights → strategy",
            title: "Understanding how people use the platform",
            interests: ["research", "data"],
            paras: [
              "Veronika and a researcher interviewed customers from both market segments. They spoke to buyers, analysts, executives, sellers and researchers, ranging from people new to the platform to experienced users.",
              "They followed up with a survey to see how common the patterns from the interviews were.",
              "The research confirmed that some people needed to explore the data in depth, while others wanted an answer as quickly as possible. It also revealed users who didn’t quite fit either group.",
              "The team added a new criterion to the way they scored features for the roadmap. <strong>How strongly did users want or need each feature?</strong> When the team rescored the backlog, the priorities for the next six months changed. Some items moved from the icebox onto the roadmap.",
            ],
            image: { src: "assets/projects/ai-work3.webp", alt: "Findings from interviews and the customer survey" },
          },
          {
            type: 'work',
            kicker: "Product design",
            title: "Quick improvements &amp; exploration",
            interests: ["ai", "research"],
            paras: [
              "Alongside the strategy work, she turned quick wins from the audit into concrete UX improvements and sent the tickets straight to development. She also explored next-generation features, including a <em>personalised homepage concept</em> with AI insights. To help users find relevant information sooner, she tested the concept with users before any code was written.",
            ],
            image: { src: "assets/projects/ai-work5.webp", alt: "A personalised homepage with AI-generated insights" },
          },
          {
            type: 'work',
            kicker: "Design foundations",
            title: "Design system &amp; DesignOps from scratch",
            interests: ["design-system"],
            paras: [
              "In phase two, Veronika built the platform's first design system: foundations, tokens and a documented component library. She embedded design into the product development lifecycle with a lightweight <em>DesignOps workflow</em>. It's now in active use by engineering, making development faster and more consistent.",
            ],
            image: { src: "assets/projects/ai-work2.webp", alt: "Design foundations, tokens and components" },
          },
        ],
      },
      {
        title: "Outcomes & impact",
        blocks: [
          {
            type: 'list',
            items: [
              "The team had a shared vision for the following year and a prioritised list of recommendations across product, design and automation.",
              "The team used evidence of user demand to <strong>reprioritise the next six months of work</strong>, bringing previously shelved features onto the roadmap.",
              "The first usability improvements went live, and the team received feedback on new concepts before investing in development.",
              "Developers started using the platform’s first shared component library and design guidelines.",
            ],
          },
        ],
      },
    ],
    learned: "The core challenge here was the tension between massive data volume and immediate discoverability. Taking one enormous dataset and deciding how much information to show at once was tricky.",
  },
  nordic: {
    headline: "Building the design function and the design <em>culture</em> for a bank that lacked both.",
    intro: "A digital-first <strong>Scandinavian challenger bank</strong> across three Nordic markets. Mortgages at its core, savings alongside, and a unique product for the elderly. Veronika joined as its first dedicated web UX designer. She owned the work end-to-end, from public marketing sites to the online-banking portals.",
    facts: [["Sector", "Fintech · Mortgage & savings bank"], ["Platform", "Responsive web · mobile-first"], ["Scope", "Public sites + banking portals"], ["Duration", "2022–2024 · 2.5 yrs"], ["Type", "Client project"]],
    heroCaption: "Presented anonymised; no real data, all visuals are abstracted.",
    parts: [
      {
        title: "The challenge",
        blocks: [
          {
            type: 'cards',
            cards: [
              { title: "No design foundations", html: "Colours and fonts lived only in front-end code — nothing in Figma, no web brand system to design against." },
              { title: "No sense of one product", html: "Moving from the marketing site to online banking felt like entering a completely different company." },
              { title: "A misunderstood proposition", html: "Many potential clients arrived expecting personal loans the bank no longer offered. The public website had to say plainly what the bank does and doesn't." },
            ],
          },
          { type: 'pull', html: "As the only designer, she owned the work end-to-end and had to advocate for a human-centred approach." },
        ],
      },
      {
        title: "Selected work",
        blocks: [
          {
            type: 'work',
            kicker: "Conversion & experimentation",
            title: "Made test-before-ship the norm",
            interests: ["experiments", "data"],
            paras: [
              "Turned forms and calculators into a conversion focus. Running the company's first-ever A/B tests, actively working with behavioural analytics, and prototype-testing redesigned features <em>before they shipped</em>.",
            ],
            image: { src: "assets/projects/nb-work1.webp", alt: "Mortgage-calculator redesign + its prototype test" },
          },
          {
            type: 'work',
            kicker: "Unifying the portals",
            title: "From filing cabinet to live dashboard",
            interests: ["fintech"],
            paras: [
              "Two disconnected portals (savings transactions and mortgage document-storage) became one online-banking experience. She made the mortgage part genuinely interactive, with a clear dashboard and motivating elements like repayment bonuses.",
            ],
            image: { src: "assets/projects/nb-work2.webp", alt: "Unified online-banking dashboard (abstracted)" },
          },
          {
            type: 'work',
            kicker: "Client onboarding",
            title: "Self-service mortgage center",
            interests: ["fintech", "service-design"],
            paras: [
              "To relieve the call centres and give clients control, Veronika designed self-service access to the mortgage application: customers could see <em>current status</em>, upcoming steps, the reasons behind a potential rejection, and exactly which documents the banker still needed to proceed.",
            ],
            image: { src: "assets/projects/nb-work3.webp", alt: "Mortgage self-service status flow (abstracted)" },
          },
          {
            type: 'work',
            kicker: "Focus on accessibility",
            title: "Quiet summer turned into an accessibility backlog",
            interests: ["accessibility"],
            paras: [
              "Nordic summers slowed the roadmap, which freed two months to pursue a project of her choice. She ran a <em>full accessibility audit</em> of the public sites, structured and prioritised the issues with the team into a backlog, and set developers up to clear them gradually over the following six months alongside their main work.",
            ],
            image: { src: "assets/projects/nb-work4.webp", alt: "Accessibility-audit backlog (abstracted)" },
          },
          {
            type: 'work',
            kicker: "Inclusive design",
            title: "Designing for the 60+ audience",
            interests: ["accessibility", "research"],
            paras: [
              "A dedicated <em>product for the elderly</em> took her past contrast ratios into the psychology of how older adults experience digital services: their mental models, confidence and trust issues, and the surprising facts about their digital habits. This understanding drove the information architecture, content and interaction patterns.",
            ],
            image: { src: "assets/projects/nb-work5.webp", alt: "60+ sub-brand — research-led IA (abstracted)" },
          },
          {
            type: 'work',
            kicker: "Closing the loop",
            title: "Every stakeholder gets to read the same data",
            interests: ["research", "facilitation", "leadership"],
            paras: [
              "She ran ongoing usability tests and multi-month satisfaction surveys, then set up a shared cloud folder where every stakeholder could access the data — both raw and in a summarised, simplified version. It surfaced something that changed the conversation with leadership: the real dissatisfaction wasn't with the interface, it was with <em>service and communication</em>.",
            ],
            image: { src: "assets/projects/nb-work6.webp", alt: "Survey-insights summary (abstracted)" },
          },
        ],
      },
      {
        title: "Outcomes — a string of firsts",
        blocks: [
          {
            type: 'list',
            items: [
              "Built the bank's <strong>first web design system</strong> — later cloned to launch an acquired brand with minimal effort.",
              "Introduced <strong>UX analytics and experimentation from zero</strong> and established test-before-ship as a practice.",
              "Unified two portals into <strong>one dashboard-led online bank</strong>, and launched self-service mortgage onboarding to lift load off call centres.",
              "Made <strong>accessibility a standing priority</strong> — a structured audit turned into a backlog worked through over months, with the 60+ experience grounded in real research on how older adults use digital products.",
              "<strong>Reframed the proposition</strong> so the public presence finally communicates what the bank does and doesn't offer.",
            ],
          },
        ],
      },
    ],
    learned: "Much of the pushback came from stakeholders without a design background — choosing a colour for taste over contrast, or requesting to fill the negative space because it “looked empty.” She learned to argue from <em>clear, data-driven evidence</em>. She also learned to translate UX insight into business language, showing not just <em>what the problem was, but why it mattered</em>.",
  },
  egov: {
    headline: "Architecting the UX for a national justice system's <em>digital</em> transformation.",
    intro: "A <strong>Middle Eastern government ministry</strong> set out to bring its entire justice system online — end-to-end digital courts with national digital-identity integration. With a programme already in flight, Veronika’s team was brought in to lead the UX design and architecture — working alongside another vendor to shape a complex public-serving product.",
    facts: [["Sector", "Public sector · GovTech · LegalTech"], ["Platform", "eGov portal · internal + citizen-facing"], ["Surface", "Service blueprints · RTL system · IA"], ["Duration", "Oct 2024 – Sep 2025"], ["Type", "Client project"]],
    heroCaption: "Presented heavily anonymised; all visuals abstracted.",
    parts: [
      {
        title: "The challenge",
        blocks: [
          {
            type: 'cards',
            cards: [
              { title: "A multi-vendor programme", html: "More than one vendor was building the portal. Much of the job was aligning on direction, communicating design decisions clearly across teams, and keeping the experience consistent." },
              { title: "Genuinely zero-to-one", html: "Not digitising PDFs: executing complex, multi-party life events using national digital identity, with no precedent to borrow from." },
              { title: "Deep systemic complexity", html: "One module spanned intersecting roles — a translator with a clerk, a citizen, a family member and a judge inside one digital court case. The system logic had to be mapped exactly first." },
              { title: "A full Right-to-Left shift", html: "Every workflow designed in Arabic. This required a complete mirroring of standard LTR interaction patterns, not just a cosmetic flip." },
            ],
          },
        ],
      },
      {
        title: "Selected work",
        blocks: [
          {
            type: 'work',
            kicker: "Foundations",
            title: "UX mapping &amp; RTL design system",
            interests: ["service-design", "design-system", "govtech"],
            paras: [
              "Discovery was heavy service mapping, role modelling and edge-case analysis before any UI. She worked with her team’s <em>business analysts</em>, in constant communication with another design team and analysts from the other vendor and product owners on the client side. In parallel, the team built a scalable <em>Right-to-Left design system</em> to modern enterprise standards: Arabic typography, grid and fully mirrored interactive components.",
            ],
            image: { src: "assets/projects/gov-work1.webp", alt: "LTR-vs-RTL component comparison (abstracted)" },
          },
          {
            type: 'work',
            kicker: "Systems",
            title: "Complex judicial-services workflows",
            interests: ["service-design", "govtech"],
            paras: [
              "Her team owned several judicial-services modules built on complex, multi-role workflows, where legal professionals, citizens and court staff all act together. They produced <em>hybrid system-and-journey maps</em> that made the logic legible to stakeholders.",
              "An example module is the <em>“online marriage”</em>. Such a flow requires digital-identity verification, secure document submission and asynchronous judicial approvals, turning a paper-heavy, in-person process into a coherent remote service while preserving its legal weight.",
            ],
            image: { src: "assets/projects/gov-work2.webp", alt: "Hybrid system-and-journey map — branching across roles (abstracted)" },
          },
          {
            type: 'work',
            kicker: "Collaboration",
            title: "Cross-cultural &amp; cross-vendor diplomacy",
            interests: ["facilitation"],
            paras: [
              "A programme like this is as much soft skill as craft: coordinating with the other vendor on the build, <em>translating UX rationale into plain business value</em>, adapting to distinct business etiquettes, and consistently advocating for the end user.",
            ],
            image: { src: "assets/projects/gov-work3.webp", alt: "Cross-vendor alignment — stakeholder map (abstracted)" },
          },
        ],
      },
      {
        title: "Outcomes & impact",
        blocks: [
          {
            type: 'list',
            items: [
              "<strong>Brought UX maturity to a high-stakes national programme</strong> — established rigorous service mapping and user-centred design on a system the public would depend on.",
              "<strong>Architected the ministry's flagship services</strong> — delivered the foundational UX for its most ambitious goals, including the fully remote, digital-identity-based online marriage module.",
              "<strong>Untangled complex operational workflows</strong> — turned intricate, multi-role judicial-services journeys into predictable UI flows designed to cut manual processing for government staff.",
              "<strong>Enhanced the RTL design system</strong> — extended its components and established reusable page- and section-level patterns that gave the portal a consistent foundation for future modules.",
            ],
          },
        ],
      },
    ],
    learned: "Designing complex systems is one challenge; doing it inside a politically sensitive, <em>multi-vendor national programme</em> is another one.",
  },
  mingly: {
    headline: "Connection for everyone — a dating app that's <em>accessible</em> by default.",
    intro: "A research-led rebrand and redesign of <strong>TvojeLáska → Mingly</strong>, an online dating platform built primarily for people with disabilities while staying open to everyone. Veronika owned it end-to-end: from primary research, through branding, to a prototype validated with disabled users.",
    facts: [["Sector", "Non-profit · Online dating"], ["Platform", "Responsive web · mobile-first"], ["Scope", "Redesign · Rebrand · Accessibility"], ["Duration", "Mar – Nov 2023"], ["Type", "Non-profit · master's thesis"]],
    heroCaption: "Public non-profit project; real brand and screens. Full methodology documented in her master’s thesis.",
    parts: [
      {
        title: "The challenge",
        blocks: [
          {
            type: 'cards',
            cards: [
              { title: "An inaccessible product", html: "A current-state audit found poor contrast, small type and broad WCAG non-compliance — hard to use for the very people it served." },
              { title: "Inclusion, not segregation", html: "Serve both disabled (immobile, visual or hearing impairments, mental issues) and non-disabled users in one product, rather than walling anyone off." },
              { title: "Trust &amp; safety", html: "Protect a vulnerable community from fake accounts and fraud — a heightened concern here." },
              { title: "Sustainability", html: "A non-profit funding model that keeps the platform running without compromising its mission." },
            ],
          },
          { type: 'pull', html: "Accessibility isn't a layer added at the end – it shapes the research, the brand, the service design and its every flow from the start." },
        ],
      },
      {
        title: "Selected work",
        blocks: [
          {
            type: 'work',
            kicker: "Discover",
            title: "Research that reframed the goal",
            interests: ["research"],
            paras: [
              "A current-state audit, user survey, behaviour analysis and competitor review. The findings: people came for a <em>serious relationship</em>, valued describing their disabilities and preferences, and 82% also used other apps. Not a niche \"disability app\" — a product people would <em>choose</em>.",
            ],
            image: { src: "assets/projects/mg-work1.webp", alt: "Survey & disability-distribution chart" },
          },
          {
            type: 'work',
            kicker: "Brand",
            title: "TvojeLáska becomes Mingly",
            interests: [],
            paras: [
              "A full rebrand to match renewed values — a new name symbolising connection and support, ready for international usage, an accessible colour and typography system, and an empathetic tone of voice positioned for an international, accessibility-aware audience.",
            ],
            image: { src: "assets/projects/mg-work2.webp", alt: "Rebrand — logo, palette & type (Roc Grotesk + Lato)" },
          },
          {
            type: 'work',
            kicker: "Define",
            title: "Structuring a feature-rich product",
            interests: ["research"],
            paras: [
              "Veronika started with the structure. She used <em>How-Might-We</em> questions, personas, sitemaps and user workflows. She prioritised scope with <em>MoSCoW</em> and prioritisation matrices before moving into wireframes. That kept an ambitious, feature-rich product disciplined and grounded in real user needs.",
            ],
            image: { src: "assets/projects/mg-work3.webp", alt: "Sitemap, personas & MoSCoW prioritisation" },
          },
          {
            type: 'work',
            kicker: "Develop",
            title: "An accessible system &amp; new pillars",
            interests: ["accessibility", "design-system"],
            paras: [
              "A complete component library in Figma built to <em>WCAG 2.2</em> — contrast, type scale, touch targets — mobile-first and friendly. On it, new pillars turned a basic site into a supportive ecosystem: <em>values-based matching</em>, community Rooms, self-development e-courses, safety (fake-account reporting &amp; ID verification), and a sustainable membership.",
            ],
            image: { src: "assets/projects/mg-work4.webp", alt: "WCAG 2.2 component library + new product pillars" },
          },
          {
            type: 'work',
            kicker: "Deliver",
            title: "Tested and iterated",
            interests: ["research", "accessibility"],
            paras: [
              "An interactive prototype tested qualitatively with <em>eight users across a range of mental and physical disabilities</em>. Feedback reshaped the design: membership simplified from three packages to two clear tiers, the home dashboard moved from cards to a faster tile system, and the match profile swapped a gallery for familiar swipe-through photos. After this iteration, she produced the finalised desktop layouts.",
            ],
            image: { src: "assets/projects/mg-work5.webp", alt: "Membership comparison table · home tiles · desktop layouts" },
          },
        ],
      },
      {
        title: "Outcomes & impact",
        blocks: [
          {
            type: 'list',
            items: [
              "Validated with the people it's for — testers cited <strong>clearer navigation and a more intuitive experience</strong>, confirming the original usability problems were resolved.",
              "<strong>Accessible by default</strong> — rebuilt to WCAG 2.2, fixing the contrast and legibility failings that previously excluded core users.",
              "<strong>Inclusion without segregation</strong> — disabled and non-disabled users share one product, with disability framed as part of a profile, not a separate pool.",
              "New pillars users welcomed — community, self-development and especially the <strong>safety features</strong> tested very positively. A simplified two-tier model funds the non-profit, and the operator plans to build the redesign.",
            ],
          },
        ],
      },
    ],
    learned: "Accessibility isn't a checklist bolted on at the end, it's a complex mindset that makes the product better for <em>everyone</em>.",
  },
};
