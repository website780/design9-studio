# Design 9 vs stillform.homes: what was different, why, and what we did

The reference was measured in the browser: element positions, sizes and corner radii at each
scroll position, how the animations are timed, the smooth-scroll settings, and the colours and
type sizes. Each row compares that with our site.

## Already matched (fixed in this round)

| # | Where | Reference | Ours before | Why it differed | Fix |
|---|---|---|---|---|---|
| 1 | Smooth scroll | Lenis library defaults: easing ≈ 0.1 per frame, wheel distance 1 : 1 | 0.085 and 0.9 × wheel — a little slower and floatier | Tuned by hand earlier | Set to the reference values |
| 2 | Hero → About | The hero is **pinned**; the cream About section slides up **over** it with a feathered, cloudy top edge; hero words fade, photo scales 1 → 1.12 | Hero scrolled away with a mist painted inside it | Different technique | Hero pinned (only until About has covered it), About carries the cloudy edge |
| 3 | Hero shade | Flat 35 % black over the photo | Gradient, lighter in the middle | — | Flat 35 % black |
| 4 | Gallery arrows | Two 40 px cream circles with thin line arrows, **visible on the centre photo from the start** of the gallery | White 46 px circles with text arrows, only shown once the photo was full screen | Built from a later frame of the reference | Same size, colour, icon and timing |
| 5 | Gallery layout | Six landscape tiles at set positions and angles (e.g. left −1 % / 14 % / 26 × 43 %, −4°), centre photo 26 % / 25 % / 46 × 38 %, serif title above-left of centre | Portrait-ish tiles in other places, centre lower | Approximated | Positions, sizes, angles and title copied from the measurements; landscape photos used for the tiles |
| 6 | Arrow icons elsewhere | Thin SVG line arrows | Text arrows (← →) in the lightbox and testimonials | — | One `Arrow` icon used everywhere |
| 7 | Text colour | Body copy in full ink `#2A2725`; only small tags at 65–70 % | Most paragraphs at 64 % grey | Softened by hand | Paragraphs back to full ink |
| 8 | Fonts | Familjen Grotesk (body, titles, labels) + Instrument Serif (quiet headlines), ink on `#EDE6D6` | Same families and colours | — | Already the same; sizes/tracking checked against the reference |
| 9 | Structure (3D) | The last photo fades into a detailed, textured **model of the same building**, then each element is shown in an x-ray view | A generic placeholder house unrelated to the photo | No model of our own space existed | Built the **galley kitchen from the last story photo** with painted marble / laminate / gloss finishes; Full View is seen from the photograph's viewpoint; then Walls, Floor, Ceiling, Cabinetry, Counters, Windows & Appliances, each shown in its real finish while the rest is ghosted |
| 10 | Closing section | "Step inside": the photo rises as a rounded card and opens to the full screen, words follow | Static full-screen photo | — | Same card-to-full-screen opening for "Work With Us." |
| 11 | Spacing | Sections are full-screen stages that flow into each other; little dead space | Large paddings (up to 230 px) between sections | Generous defaults | Section paddings cut by roughly 40–50 % |
| 12 | Projects | (not on the reference) | Columns of different heights left big empty areas at the bottom | Photos of different shapes + column offsets + parallax | One card proportion (4 : 3), three equal columns, smaller offsets and drift |

## Matched in earlier rounds

| Where | What |
|---|---|
| About statement | One photo box flies from the full screen into the empty slot in the sentence while the words rise out of masks; hairline draws; copy follows (measured to the pixel) |
| Split cards (Services) | Photo box slides to the other half, its photo wipes down, the next text card rises into the free half, at the reference's pace: 1.1 s per change (box 0.9 s, photo 0.8 s, title lines at 0.5 s, number and copy at 0.65 s), quick scrolls queue one after another |
| Why Us | One pinned stage: portrait card → full screen → centre frame; photos move between the small top-left and bottom-right frames; words change line by line; rolling counter |
| Loader, header, menu, footer card | Same layout and behaviour |

## Still different, on purpose

| Where | Why |
|---|---|
| Logo | Design 9's own logo replaces the "STILL / FORM" word logo |
| Extra sections | Projects, Work Process (room that builds itself), Studio, Testimonials and the enquiry form are Design 9 content the reference doesn't have; they use the same type, colour and motion language |
| Copy | All words are Design 9's own |

## What would make it perfect

1. **Your real 3D model.** Send the kitchen (or any project) as a GLB/glTF exported from SketchUp/3ds Max with materials named by element (walls, floor, ceiling, cabinets, counters, windows). It drops into the same seven stages and will look like the render.
2. **A dedicated hero photo.** The reference hero is a wide exterior with foliage in front. A wide, bright 2400 px+ render of your best room would make the first screen stronger.
3. **Own photos for Services.** Done — each service now uses one of the studio's own project photos. Photos of the team at work (material boards, site visits, client meetings) could be added later.
4. **More originals at full size.** Some project photos are 1280 px; 2400 px exports would keep the full-screen moments crisp.
5. **Client names (optional).** Captions show room names only; add project/client names if your clients agree.
