# Even Cargo — Homepage & Our Impact

A two-page website for **Even Cargo**, India's first all-women logistics company. It tells the organisation's ten-year story and its next chapter: *Making the Gig Economy Work for Women.*

Built as a Software Developer assignment from the "Final Homepage & Impact Page Content" brief.

![Homepage hero](docs/home.png)

| Our Impact | Mobile |
|---|---|
| ![Impact page](docs/impact.png) | <img src="docs/home-mobile.png" width="260" alt="Homepage on mobile"> |

---

## Quick start

Plain HTML, CSS and JavaScript. There are no dependencies and no build step.

```bash
git clone https://github.com/Gautam-aman/even-cargo-website.git
cd even-cargo-website
python3 -m http.server 8000
```

Then open <http://localhost:8000>. You can also double-click `index.html`, but a local server is closer to production.

---

## What's inside

### Page 1: Homepage
| # | Section | How it's presented |
|---|---|---|
| 1 | **Hero**: *Empowering Women. Delivering Change.* | Photo collage with a "shipping label" tag (Consignment: Independence · Dispatched: 2016) |
| 2 | **Ten years. Countless journeys.** | Repeating "A decade of…" headline. An impact strip of 10,000+ / 18 / 10 years with count-up numbers over photos that go from black-and-white to colour on hover |
| 3 | **Our journey** | A 2016 → 2026 timeline with a scooter that rides along as you scroll, and two chapter cards |
| 4 | **Our philosophy** | Set as a literal equation: Mobility + Skills = Dignified Livelihoods |
| 5 | **What we do** | Editorial list of three services, with a photo that follows the cursor on hover |
| 6 | **Our next chapter** | Full-bleed photo with parallax |
| 7 | **Our partners** | Logo wall filterable by Corporate / Government / Development, with a "Your organisation?" tile |
| 8 | **Closing** | Oversized call to action: *The future of work must work for women.* |

### Page 2: Our Impact
| # | Section | How it's presented |
|---|---|---|
| 1 | **Hero**: *10 Years. Countless Journeys.* | Type-led hero over a photo band |
| 2 | **Impact by the numbers** | 10,821 · 89% · 85% · 18 cities, next to an **interactive dot map of India** with every city marked |
| 3 | **Mobility** | A 100-dot waffle chart. Pick 88% / 93% / 90% / 72% and the grid redraws |
| 4 | **Workplaces change** | Three data cards: a loss-reduction bar, a 95%+ success meter, and 9 of 10 customer figures filled in |
| 5 | **Beyond income** | 89% and 78%. Then "91% initially believed logistics was ~~a man's job~~" with an animated strike-through |
| 6 | **Employment model** | The six steps as a **delivery route with six stops**: a clickable stepper that advances on its own, vertical on mobile |
| 7 | **Mahila Rozgar Maah** | Mobilise → Train → Place, plus an edition-by-edition reach chart. Hatched bars and a side-by-side panel separate women *reached* from women *employed*, as the brief requires |
| 8 | **Institutionalising inclusion** | Project cards for Don Bosco Mondo (2024), Lodha (2025) and GIZ India (2026) |
| 9 | **Women's stories** | 11 individual story cards, each with its own colour. Filter by city. Open a full story and move between stories with ← → |
| 10 | **Closing** | *…in spaces where they were once unseen.* |

Both pages share a sticky header that hides as you scroll down, a full-screen mobile menu, and a **Partner with us / Get in touch** side panel. The panel's form checks fields as you go and shows a success message.

---

## Design approach

- **A palette from the street.** Marigold (delivery jackets, festival garlands), asphalt ink and chalk-paper off-white, with brick red used sparingly for emphasis.
- **Type with a job to do.** [Archivo](https://fonts.google.com/specimen/Archivo), a variable font with a width axis, set condensed and heavy for headlines and numbers. [Newsreader](https://fonts.google.com/specimen/Newsreader) serif for quotes and ledes, to bring in a human voice.
- **Logistics as the visual metaphor.** Shipping labels, barcodes, routes, stops and dashed road lines run through the whole site, so it reads as *this* organisation rather than a generic non-profit template.
- **Show the data, don't list it.** Wherever the brief gave a percentage, it is drawn: a waffle chart, a meter, figures, bars or a map.
- **People, not testimonials.** Story cards get distinct treatments and full narratives instead of a uniform quote carousel.

## Accessibility & UX

- Semantic landmarks, a skip-to-content link and a logical heading order
- Everything works by keyboard: tabs (arrow keys), the stepper, the story viewer (← →), and `<dialog>` modals that return focus when closed
- Visible focus rings and `aria-live` updates for content that changes
- `prefers-reduced-motion` turns off animation and shows numbers straight away
- Responsive from 360 px up, with no sideways scrolling
- Images load lazily and the main hero image loads first

---

## Project structure

```
.
├── index.html            Homepage
├── impact.html           Our Impact page
├── assets/
│   ├── css/style.css     Design tokens at the top, then one block per section
│   └── js/
│       ├── main.js       Shared: header, menu, scroll reveals, counters, contact panel, partner filter
│       ├── impact.js     India dot map, waffle chart, employment route, story viewer
│       └── stories.js    Editable content: women's stories and map cities
└── docs/                 README screenshots
```

Content that the team is likely to edit is kept in plain data, in `assets/js/stories.js`, so updating it doesn't mean touching the layout code.

### Customising

- **Colours and fonts:** CSS custom properties in `:root` at the top of `style.css`
- **Add a story photo:** set `photo: "assets/img/stories/name.jpg"` on that entry in `stories.js`. The designed initial is replaced automatically
- **Change map cities:** edit `EC_CITIES` in `stories.js` with `[name, longitude, latitude]`
- **Connect the form:** replace the marked submit handler in `main.js` with a call to your form endpoint or CRM

---

## Content still needed before launch

| Item | Where | Status |
|---|---|---|
| Story narratives & quotes | `assets/js/stories.js` | ⚠️ **Placeholder copy** to show the layout. Replace with text from the coffee-table book |
| Story portraits | `stories.js` → `photo` | Empty. Cards fall back to a designed initial |
| The 18 cities | `stories.js` → `EC_CITIES` | Illustrative list. Confirm with the team |
| Partner logos | `index.html` → `#logos` | Three named partners shown as text. Remaining tiles are slots for approved logos |
| Photography | `index.html`, `impact.html` | Unsplash images standing in for Even Cargo's own photography |
| Form backend | `assets/js/main.js` | Front end only. Not connected to a service yet |

## Credits

- Stand-in photography: [Unsplash](https://unsplash.com) (Unsplash License)
- Fonts: Archivo and Newsreader via Google Fonts (SIL Open Font License)
- Content: Even Cargo website brief
