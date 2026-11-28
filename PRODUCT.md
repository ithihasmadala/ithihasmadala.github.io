# PRODUCT.md

Product truth for ithihasmadala.github.io. Taken from Ithihas's brief of 26 November 2026 (relayed by the session
that set up his Fiverr profile; every fact there was checked against LinkedIn, the live sites and commit history).
Nothing here was gathered by interview, so treat any line marked *inferred* as open. The direction changed on
27 November 2026 (below); where the two disagree, the later one holds.

## What it is

The personal site of Ithihas Madala, Bengaluru, CEO of Opus Aether Industries. He is the face of the company and
posts what it builds, as it builds it, on his own accounts (27 November 2026): an engineer and businessman building
in public, with some things open-sourced and the how shown. The site
leads with what he does as CEO now and did as CTO of Aether Wealth, then his other projects, his writing (the Opus
Aether blog's posts appear here too) and the journey before. Fiverr is one quiet link at the bottom.

Later, each build gets its own page here: what it does, the parts, the code and what went wrong on the way.

## Who visits

- People who saw a build of his on X, Instagram or YouTube and want to know who he is. *inferred*
- Founders, engineers and possible partners who look him up by name. *inferred*

## The job

Within a few seconds: who he is, what he is building now, proof he has built things, and where to follow him.

## Facts the site may state

- Co-founder and CEO, Opus Aether Industries (Apr 2026 to now; LinkedIn and opusaether.com/about). A physical AI
  company: our AI designs real parts and we 3D print them; next, robots that run the printers. He looks after
  customers, sales and partners. Started Dec 2025 as a venture studio, merged with Garudron AI in Oct 2026. Link https://opusaether.com (the home page only).
- Co-founder and CTO, Aether Wealth (Dec 2025 to Sep 2026). An AI trading platform: live charts, alerts, a journal
  and an AI assistant. Next.js, NestJS/tRPC, Postgres, Redis, FastAPI/LangGraph on AWS Bedrock; 800+ merged PRs.
  It closed in Sep 2026: a case study, never a sign-up link.
- Playment / TELUS Digital, Jul 2022 to Apr 2026, intern to Full Stack Developer II, on GT Studio (a platform for
  labelling AI training data).
- BITS Pilani (Goa), 2018 to 2023, dual degree: M.Sc. Biological Sciences and B.E. Electronics & Communication.
  Led Project Kratos, the university Mars rover team, to the University Rover Challenge in Utah (best-scoring
  Indian team). LinkedIn: 3.5 years on the team, led it in his final year, made the mechanical, electrical,
  software and life-detection subsystems work together, raised funding and managed the team. Never say he wrote
  the rover software.
- iGEM 2020 (team BITSPilani-Goa_India, project SugarGain): Gold medal, Best Software, Best Composite Part
  (https://2020.igem.org/Team:BITSPilani-Goa_India).
- IEEE paper: "Motor Imagery Based Multimodal Biometric User Authentication System Using EEG", 2020 International
  Conference on Cyberworlds, second author (https://ieeexplore.ieee.org/document/9240525,
  doi 10.1109/CW49994.2020.00050).
- Rover photos: the URC 2022 team photo in Utah (from a teammate's page; only 799px wide). The earlier photo was from
  IRC 2023 in Bengaluru. Two more that Ithihas sent on 28 Nov 2026 (Instagram screenshots, the carousel arrow and dots
  cropped off): the whole team on the steps at BITS Goa with an early rover, and the rover at an equipment panel,
  taken to be ARC 2022 in Istanbul (same panel and road as a teammate's ARC photos; his to confirm).
- Work: Legion (open-source orchestration for AI coding agents, https://legion.opusaether.com,
  github.com/Opus-Aether-AI/legion-core, 65 releases); a Pine Script to JavaScript transpiler
  (github.com/Opus-Aether-AI/pine-transpiler, co-built, 38 stars on 27 Nov 2026); headless Shopify storefronts from his storefront
  system: Casa Forma (https://casaforma.store), Bhagwan Bazaar (https://store-bhagwan-bazaar.vercel.app), Parva
  (https://store-parva.vercel.app), The Automotive Archive (https://store-automotive-archive.vercel.app, a
  cinematic scroll with no 3D); the Opus Aether site (3D hero, AI design demo); Aether Wealth.
- Links: X https://x.com/helloithihas (from his GitHub profile), LinkedIn https://www.linkedin.com/in/ithihasmadala,
  GitHub https://github.com/ithihasmadala, Fiverr https://www.fiverr.com/ithihaaas. Instagram: handle not given yet.
- The storefronts were paused on 26 November 2026: show them as screenshots, with no links and no "live".

## Never

- Anything confidential about Opus Aether: fundraising, investors, cap table, salaries, customers by name,
  internal plans.
- Any private repository, by name or otherwise.
- Client work, users or revenue he does not have.

## Voice

Like a person talking: short and plain. No slogans, no forced lists of three, no "not X but Y", nothing that reads
as written by AI.

## Platform

web. Static site on GitHub Pages (`gh-pages`, deployed by `.github/workflows/deploy.yml` from `main`).

## Stack

Vite and TypeScript, plain Three.js (the GetLayers particle engine in `src/field/`, live in the hero's tile),
GSAP ScrollTrigger and Lenis for smooth, cinematic scrolling (his ask, 27 November 2026). Fast, responsive and
accessible: a lighter shape on phones, and a still with no smooth scroll or reveals for reduced motion.
