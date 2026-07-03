# Research — Popular Backgrounds for Event LED Visuals & 3D Mapping in Vietnam

*Compiled July 2026, before implementation of the Backdrop Engine.*

## 1. Context

Vietnamese event production (gala dinners, year-end parties / tất niên, weddings,
brand launches, concerts, government & heritage 3D-mapping shows) relies heavily on
LED walls as the primary stage backdrop. Teams typically hunt for stock abstract
footage that rarely matches brief, brand colors, or the exact LED wall resolution —
the exact pain point this project solves.

## 2. What is actually used on Vietnamese LED stages

### 2.1 Corporate — Gala Dinner / Year-End Party (biggest volume segment)
The dominant commercial event type in Vietnam. Recurring visual language:

- **Gold on black / deep burgundy / navy** — "sang trọng" (luxury) palettes are the
  default for gala dinners; gold particle dust, golden bokeh, shimmering silk.
- **Rising golden particles & light streaks** — used behind lễ khai mạc (opening),
  award ceremonies, and toast moments.
- **Silk / fabric waves** — flowing golden or red silk is a signature Vietnamese
  stage motif (áo dài / lụa associations).
- **"New Vision 20XX" tech themes** — corporate kick-offs use blue/cyan tech lines,
  perspective grids, HUD/data-stream looks, lens flares.
- **Countdown / celebration bursts** — fireworks and confetti-like particles for
  year-end countdown segments.

### 2.2 Festival & Tết
- **Fireworks (pháo hoa)** over dark skies — countdowns, Tết celebrations, National
  Day (2/9), Reunification Day (30/4) city-scale shows.
- **Red & gold** palettes — Tết, lunar new year, anniversaries.
- **Floating lantern / hoa đăng orbs** — heritage festivals (Hội An, Huế).
- Heritage 3D-mapping shows (HCMC City Hall, Huế by Light) favor **golden particle
  reveals, cultural pattern washes, and warm volumetric light**.

### 2.3 Weddings
- **Soft bokeh** (champagne, blush, ivory), slow drifting particles, dreamy
  gradients, warm rays — romantic, low-motion, non-distracting loops.

### 2.4 Concerts / EDM / Brand shows
- **Neon tunnels**, kaleidoscopic mandalas, strobing beams, glitch geometry,
  retro-futurist grids, high-energy plasma/liquid metal — standard VJ loop
  vocabulary, beat-synced.

### 2.5 Universal stock categories teams search for
Sky & clouds, sunset gradients, aurora, starfields & nebulae (galaxy openers are a
staple for "vision"/"journey" segments), ocean/water caustics, smoke/ink, abstract
liquid marble, minimal line waves, mesh gradients.

## 3. Trend signals (2025–2026)

- LED walls acting as **lighting instruments**: color washes, ambient texture,
  slow-evolving dynamic backgrounds coordinated with the lighting rig.
- **Immersive/wrap-around formats** → demand for ultrawide and custom resolutions
  (e.g. 3840×1080, 5760×1080 blends), not just 16:9.
- **Retro-futurism**: glowing gradients, metallic finishes, sci-fi grids.
- **Minimalist maximalism**: clean fields with a single bold moving element.
- **Real-time / generative content** replacing static stock footage — exactly the
  procedural approach used here.

## 4. How research maps to product categories

| Category in app | Driven by |
|---|---|
| Luxury & Gala | Gala dinner gold/black/burgundy, particles, bokeh, silk |
| Festival & Tết | Fireworks, red-gold, lanterns/orbs |
| Wedding & Romance | Soft bokeh, pastel gradients, gentle rays |
| Tech & Corporate | Kick-off "vision" themes: grids, HUD lines, data streams |
| Concert & EDM | Tunnels, kaleido, beams, strobes, glitch geometry |
| Universe & Space | Nebula/galaxy openers, starfields, warp |
| Sky & Atmosphere | Clouds, sunset, aurora |
| Nature & Water | Ocean waves, caustics |
| Liquid & Silk | Fluid marble, flowing silk |
| Gradients | Mesh/flow gradients, color washes (LED-as-lighting trend) |
| Particles | Dust, rising embers, floating fields |
| Light FX | God rays, flares, beam sweeps |
| Geometric & 3D | Raymarched metallic shapes, retro grids |

## 5. Product decisions taken from research

1. **Procedural GPU shaders, not stock clips** — every preset is resolution-independent
   and brandable (recolor to any brand palette in seconds).
2. **Hundreds of presets, organized by event use-case first** (Gala, Tết, Wedding,
   Corporate…) and by visual family second — matching how event designers brief.
3. **Export at arbitrary resolution** including vertical, square and ultrawide LED
   sizes, since Vietnamese stages frequently run non-16:9 pixel maps.
4. **Adjustable factors per preset** — colors, speed, scale, density, intensity,
   grain/vignette — so one preset covers many briefs.
5. **Prompt box** understands Vietnamese + English keywords (e.g. "sang trọng",
   "tết", "cưới", "vũ trụ", "sóng biển") and builds a matching preset.

## Sources

- [Top 10 Stage Background LED Screen Designs — CRTOP LED](https://www.crtop-led.com/blog/top-stage-background-led-screen-designs-visual-impact/)
- [Immersive LED Display Technologies — Event-Technology Portal](https://eventtechnology.org/2025/11/24/immersive-led-display-technologies-the-new-visual-powerhouse-behind-unforgettable-events/)
- [2025 Trends in Concert LED Backdrop Display Visuals — DKing Display](https://dkingdisplay.com/archives/7973)
- [Live Event Lighting: 4 Trends — Elite Multimedia](https://elitemultimedia.com/4-event-lighting-trends-to-try-in-2025/)
- [Top 7 Motion Design Trends 2025 — Pixflow](https://pixflow.net/blog/2025-motion-design-trends/)
- [Mastering LED Walls & Projection Mapping — Ticket Fairy](https://www.ticketfairy.com/blog/mastering-led-walls-projection-mapping-in-2026-tech-strategies-for-immersive-event-visuals)
- [8 Trends Reshaping Corporate Event Production — Corporate Event News](https://www.corporateeventnews.com/event-trends/lights-screens-action-8-trends-reshaping-corporate-event-production)
- [Thiết kế visual LED trong sự kiện — AN Media](https://anmedia.vn/sv-thiet-bi-su-kien/thiet-ke-visual-led/)
- [HCMC 3D mapping light show — Tuoi Tre News](https://news.tuoitre.vn/ho-chi-minh-city-begins-national-reunification-celebrations-with-dazzling-3d-mapping-light-show-103250420111821661.htm)
- [HCMC City Hall 3D Mapping — Vietravel Asia](https://vietravelasia.com/en/blog/ho-chi-minh-city-hall-dazzles-with-3d-mapping-spectacle-20241206)
- [3D Mapping là gì — HCOM](https://hcom.vn/3d-mapping/3d-mapping-la-gi-ung-dung-cong-nghe-trong-cac-nganh-nghe-tai-viet-nam.html)
- [3D Mapping in Events and Weddings — Bliss Vietnam](https://www.blissvn.com/en-US/applying-3d-mapping-in-events-and-weddings)
- [Huế by Light — Brands Vietnam](https://www.brandsvietnam.com/congdong/topic/338208-hue-by-light-the-live-show-trinh-dien-3d-mapping-tren-di-san-dau-tien-tai-viet-nam)
- [Mẫu Backdrop Year End Party 2025 — Adavigo](https://adavigo.com/tin-tuc/mau-backdrop-year-end-party-dep-nhat-2025-20490)
- [100+ mẫu backdrop year end party — Sen Xanh Event](https://senxanhevent.vn/backdrop-year-end-party.html)
- [Backdrop Gala Dinner sang trọng — Pro-AVL](https://pro-avl.vn/en/goi-y-cac-mau-backdrop-gala-dinner-dep-sang-trong)
- [Top mẫu backdrop Year End Party — AN Media](https://anmedia.vn/top-mau-backdrop-year-end-party-tiec-tat-nien/)
- [VJ Loops and Tour Visuals — Story Loop](https://storyloop.com/type/vj-loop/)
- [VJ Loops guide — Artlist](https://artlist.io/blog/vj-loops/)
- [VJing — Wikipedia](https://en.wikipedia.org/wiki/VJing)
- [FELIC Studio Vietnam](https://www.felic.studio) *(design reference — site not reachable from build environment; design system approximated and kept fully themeable)*
