# Aayan Faras Portfolio

A static, single-page portfolio for Aayan Faras: backend-focused full-stack developer building AI products. Pune, India. B.Tech IT 2028, open to software engineering internships.

## Design

Near-black warm background, cream editorial serif headings with italic accents, clean sans-serif body, monospace micro-labels, hairline dividers, and one restrained burnt orange accent. Sections: hero, proof strip, person behind the work with a Backend / AI Products / Core CS selector, selected work (BugsaurCode, SkillBarter, Placement Predictor), how I think and work accordion, experience and journey timeline, and a closing contact section.

## Animation

Calm, cinematic motion in the spirit of the reference Aayan chose, rebuilt originally:

- Hero name and statement rise and de-blur in a staggered sequence.
- Sections reveal on scroll with fade, small rise and blur clearing.
- Floating navigation hides while scrolling down and returns while scrolling up, with a thin orange scroll-progress line and an active-section dot.
- The discipline selector crossfades content; the accordion animates height smoothly.
- Project visuals reveal a cream circular arrow badge on hover.
- A Motion on/off pill lets visitors pause animation. The operating system's reduced-motion preference is respected on first visit.

## Performance choices

Built to be faster than a framework-heavy portfolio:

- No framework, no build step, no JavaScript dependencies. Three small files: `index.html`, `styles.css`, `script.js`.
- No photographic images. Every visual is inline SVG or CSS, so there are no image downloads and no layout shift from media.
- Animation uses transform, opacity and filter only. Scroll handling is passive and batched through `requestAnimationFrame`; reveals use `IntersectionObserver` instead of scroll polling.
- Fonts load with `display=swap` from Google Fonts with preconnect. The resume PDF downloads only when clicked.
- Semantic HTML, keyboard-focus styles, ARIA states on the selector, accordion and mobile menu, and a reduced-motion path for accessibility.

Interview line: "I kept the portfolio static and dependency-free, animated only transform and opacity, and used IntersectionObserver for reveals, so the premium feel costs almost nothing in performance."

## Files

- `index.html` - content and structure
- `styles.css` - design system, layout, animation, responsive rules
- `script.js` - navigation, progress, reveals, selector, accordion, motion toggle, emblem parallax
- `Aayan-Faras-Resume.pdf` - resume linked from the hero, footer and contact flow
- `vercel.json` - static deployment config with no framework or build command, plus basic security headers

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy

This folder is deployable as-is on any static host. On Vercel, import the repository or drag the folder into a new project with no build command and the folder as the output/root directory. Production deployment to Aayan's existing portfolio domain needs his separate go-ahead after a preview check, and the current live site should be recorded as the rollback target first.

## Content honesty

Every number on the page is supportable: 3 selected projects, 2 internships, CGPA 8.01, BugsaurCode's 277-problem workspace, and Placement Predictor's 50k-row dataset at about 80% accuracy. The chart panel is labelled as an illustrative model view. No production latency, usage or revenue figures are claimed.
