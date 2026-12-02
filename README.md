# Design 9 Studio — website

Next.js 16 · React 19 · Three.js · GSAP ScrollTrigger + SplitText · Lenis smooth scroll

## Direction
Built from scratch in the language of STILL / FORM (stillform.homes), chosen by the client:
warm paper, deep brown ink, one grotesk set tight, a soft serif for the quiet headlines, rounded
photographs, and images that grow out of the type. Kept from the previous version, on request:
the story photo banners, the projects grid and the work-process room. All copy, the logo and the
photographs are Design 9's own.

- Type: Familjen Grotesk (body, headings, labels) and Instrument Serif (hero, quiet headlines,
  testimonials, footer).
- Colour: paper `#ede6d6`, ink `#2a2725`, white cards, the brand tan `#b19777` as a small accent.
- Shape: rounded cards and photographs (18–30px), hairlines, small uppercase labels.

| Section | What happens |
|---|---|
| Loader | Dark screen split on one hairline — logo left, counter right; the halves part to open the hero. Shown once per visit (browser session); later page loads skip it |
| Hero | Full-bleed photo, the tagline in serif, two links, facts across the middle; a warm mist rises into paper |
| About (pinned) | Project photos scattered around a photo box → they slide out to the sides and the box opens to the full screen (arrows to look through) → the statement fades in and the box flies into the empty slot at the start of the sentence while the words rise out of masks → hairline, copy. Figures and paragraphs follow |
| Reel + Structure (pinned) | "Design 9 Studio" marquee with a small card in the middle → the card opens to the full screen → the three banner photos dissolve into each other (WebGL) with the taglines → fade into a 3D model of the kitchen in the last photo: Full View (seen from the photo's viewpoint), then x-ray stages Walls, Floor, Ceiling, Cabinetry, Counters, Windows & Appliances — each element in its real finish while the rest is ghosted. Drag to rotate |
| Projects | Title with a photo in its line, three drifting columns of tilting cards, lightbox, load more |
| Services (pinned) | Split cards: one photo box slides to the other half for each service while its photo wipes down to the next, and the next text card rises into the half it left (1.1 s per change, as on the reference; one wheel or trackpad scroll = one card) |
| Why us (pinned) | Serif headline on white with letters rising → one stage: the first photo enters as a rounded portrait card, opens to the full screen with "More Than Design, It's a Mindset.", then shrinks into the middle. For each reason the photo moves up into the small top-left frame, the next grows from the bottom-right frame into the middle, and the words change line by line; counter bottom-left |
| Process | One pinned screen, side by side: the four steps on the left (the current one opens to its text; click a step to jump to it) and, on the right, a room that builds itself in 3D as you scroll: the plan is drawn from above (grid, walls, door swing, dimensions, furniture outlines) → the view tilts and walls rise as wireframes past a scan plane, wireframe furniture grows → paint rises, oak boards are laid, fluted panels, glass, skirting and the door go in, the rug unrolls → the furniture drops in piece by piece and the lights come on (`src/lib/three/room.ts`) |
| Testimonials | Serif quotes one at a time, round arrows, counter, auto-advance |
| Contact | Full-screen "Work With Us." with a pill button, then the enquiry form and studio details |
| Footer | Rounded card: logo, tagline in serif, links, socials, contact, back to top |

The header is the logo and MENU; the links drop down when the pointer rests on MENU (a tap opens
it on touch screens). As on the reference: bold 16px capitals set tight, about 25px apart; hovering a
link rolls its letters up while a copy rolls in (`src/components/Roll.tsx`); the four round dots of
the MENU icon open into a diamond. It turns white over dark photographs. The logo is `public/assets/logo.svg`,
traced from the studio's artwork into true vector outlines so it stays sharp at any size.

## Pages
The same pages as design9studio.in (its "Portfolio" link leads nowhere, so Projects covers it).
Every inside page opens with the same hero — breadcrumb, the page name in very large type whose
letters rise, a line of intro, and a photograph that grows from a rounded card to the full width
as you scroll — and ends with a compact "Work With Us." band (one rounded photograph with the words
and a button) leading to the contact page; the full-screen version stays on the home page. Moving between
pages, the page fades and lifts away and the next one rises in; the header stays put.

| Page | Route | What is on it |
|---|---|---|
| Home | `/` | The sections above (Our Story moved to About) |
| About Us | `/about` | Our Story, compact (statement with a photo in its line, the story in three short columns, a small row of figures) → a pinned strip of project photos sliding sideways → founder on a dark split card → the name "Design 9" → the nine elements as a grid (the ninth, commitment, in tan) → call. The process steps and FAQs are commented out in `src/app/about/page.tsx` (components kept: `page/Steps.tsx`, `page/Faq.tsx`) |
| Services | `/services` | Every service in full; a held frame on the left wipes to each service's photograph and rolls its number as you read → testimonials → call |
| Projects | `/projects` | All 40 projects, 24 at a time with load more, filtered by space (Living, Bedrooms, Kitchen & Dining, Bath & Vanity, Workspaces), lightbox → call |
| Testimonials | `/testimonials` | All eight quotes, numbered, each under a hairline → call |
| Contact Us | `/contact` | The enquiry form beside the studio's details → a Google map of the studio (embedded, toned to the site's colours; with a mouse it takes the wheel only after a click) with the address, call, mail, social links and directions on a dark card over its corner |

Shared pieces: `src/components/Shell.tsx` (smooth scroll, loader, header, footer, page fade),
`src/lib/nav.ts` (every internal link: same page → smooth scroll, other page → fade),
`src/components/page/*` (the inside-page sections).

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Where things live
- `src/lib/content.ts` — all copy (taken from the current site), logo and image paths
- `src/components/sections/*` — one file per section
- `src/components/Grow.tsx` + `src/lib/useReveals.ts` — the photo-in-the-line effect and other scroll reveals
- `src/components/Hud.tsx` — the overlay used by the story scene
- `src/lib/three/slides.ts` (banners), `structure.ts` (3D house), `room.ts` (work process) — the WebGL scenes; `src/lib/useScene.ts` runs them
- `src/app/globals.css` — tokens and all styles

## Before launch
- The 3D kitchen in the Structure section is modelled in code from the kitchen renders
  (`src/lib/three/structure.ts`, finishes painted on canvases). When the studio's own model arrives
  (glTF/GLB is easiest), load it there and tag its parts as walls / floor / ceiling / cabinets /
  counters / fixtures so each stage can highlight them. Stage names and lines are in `structure`
  in `content.ts`.
- `docs/stillform-comparison.md` lists every difference found against the reference, why it
  existed and how it was fixed.
- The six service photos are the studio's own project photos (set per service in `services.items`
  in `content.ts`).
- The FAQ (`faq` in `content.ts`, `page/Faq.tsx`) is ready but hidden for now; uncomment `<Faq />` in
  `src/app/about/page.tsx` to show it.
- Project photographs are the studio's own, resized into `public/assets/work/` as WebP in two
  sizes (`-lg` long side ≤ 2200px, `-sm` ≤ 960px). Which photo goes where is set in `photos`
  in `content.ts`; the projects grid is `projects.items` (title, category, original size).
  To add more, export them the same way and add a line to `projects.items`.
- The logo, favicon and founder portrait still come from `https://www.design9studio.in/assets/images/`
  through the `/img` rewrite in `next.config.ts`. Copy them into `public/assets/`, set `ASSET_ROOT`
  in `content.ts` to `"/assets/"` and remove the rewrite.
- The contact form opens the visitor's email app (mailto). Wire it to a form service if you want
  submissions stored.
- The previous (Santal-style) version is kept in `../versions/santal` for reference.
