# AEVYRA FILMS --- Antigravity Website Build Brief

**Brand:** Aevyra Films\
**Tagline:** Every Frame Has a Feeling.\
**Purpose:** Independent film production and storytelling brand.\
**Budget:** ₹0 initially.

This document is the complete source of truth for the first website
version. Inspect the existing workspace before changing anything.
Preserve its framework, useful files, integrations and working
Cloudflare/GitHub setup.

## 1. Brand direction

Aevyra Films should feel like a premium independent film studio---not an
AI-tool website, generic agency template or personal blog.

-   Personality: cinematic, elegant, emotional, thoughtful and
    contemporary.
-   Genres: romance, emotional drama, mystery, thriller and horror.
-   Palette: near-black `#0B0B0D`, charcoal `#151519`, raised surface
    `#1D1D22`, muted gold `#B99A62`, warm ivory `#F2EEE6`, secondary
    text `#A7A19A`.
-   Use elegant editorial serif headlines and clean sans-serif body
    text.
-   Use cinematic imagery, restrained gold accents, spacious layouts,
    subtle transitions and strong contrast.
-   Make it fully responsive and accessible.
-   Do not imitate an existing studio logo or franchise.
-   Create a simple original wordmark and favicon.
-   Public copy should focus on films and storytelling, not production
    technology. Do not make false claims about how films were made.

**Writing style:** concise, emotional and professional. Never invent
awards, reviews, audience statistics, press coverage, team biographies,
release dates, production credits or partnerships.

## 2. Required pages and sections

### Home `/`

-   Premium header with wordmark, working navigation and "Explore Films"
    action.
-   Cinematic hero with AEVYRA FILMS and "Every Frame Has a Feeling."
-   Featured film: The Unsent Letters.
-   Film discovery by genre.
-   Latest stories area.
-   Short studio introduction.
-   Contact/collaboration call to action.
-   Complete footer and social links (hide links until real URLs are
    supplied).

### Films `/films`

-   Responsive poster grid.
-   Each card: title, genre, short synopsis and status.
-   Simple genre filters if practical.
-   Read film data from one central data file.
-   No fake releases; show "More stories coming soon" where appropriate.

### Film detail `/films/the-unsent-letters`

Use this approved story summary: "Arjun, a quiet young man, writes
letters every night to Meera, his late wife, but never sends them. On a
rainy evening, a paper boat made from one of his unsent letters reaches
him. The words 'I never told you I loved you enough' break through his
grief. He folds the letter into a boat, releases it into a puddle, and
sees Meera's smiling reflection one last time."

-   Genre: Romantic Short Drama.
-   Mood: melancholic, poetic and emotional.
-   Status: Coming Soon until the owner supplies a real video URL and
    confirms release.
-   Include synopsis, genre, status, replaceable poster artwork and
    video area.
-   Do not invent runtime, cast, release date or credits.

### Watch `/watch`

-   Embed YouTube or Facebook videos only when real URLs are configured.
-   If none exist, show a polished "Films coming soon" state.
-   Never show a fake video player.

### Behind the Stories `/stories`

-   Editorial area for inspiration, story notes, stills and
    announcements.
-   Do not invent factual production history.
-   Make future entries easy to add from the central content data.

### About `/about`

Use honest copy: "Aevyra Films is an independent film production and
storytelling brand built around original stories, memorable moments and
the emotions that stay with us. From romance and drama to mystery and
suspense, our aim is to create films that invite audiences to feel,
reflect and remember." Do not invent founder names, team, location,
company registration, history or credentials.

### Contact `/contact`

-   Professional collaboration and general enquiry invitation.
-   Use a mailto link only if an actual email is configured.
-   Do not invent email, phone or address.
-   Do not display a non-functional form. Use a real free service only
    if already configured and tested.

## 3. Central content configuration

Put editable content in one clear file (for example
`src/data/siteContent.ts`, or the equivalent for the existing stack).
Keep brand details, navigation, social URLs, contact email, films,
stories, video URLs and release statuses there.

Initial film record: - Title: The Unsent Letters - Slug:
the-unsent-letters - Genre: Romantic Short Drama - Mood: Melancholic,
poetic, emotional - Status: Coming Soon - Video URL: empty - Poster:
replaceable placeholder, never presented as official artwork.

Make adding a future film as simple as adding one object with title,
slug, genre, synopsis, status, poster and optional video URL. Do not
invent additional Aevyra releases.

## 4. Functionality and quality

-   Mobile-first responsive design; test phone, tablet and desktop.
-   Working mobile navigation, links, cards, genre filters and CTAs.
-   Semantic HTML, keyboard access, visible focus states and useful alt
    text.
-   Lazy-load below-the-fold images and reserve image dimensions to
    prevent layout shifts.
-   Custom 404 page.
-   Favicon, page titles, meta descriptions and Open Graph sharing
    metadata.
-   Consistent header and footer.
-   Respect reduced-motion preferences.
-   No accounts, login, comments, payments, subscriptions, database,
    admin dashboard or analytics in this first version.
-   No huge background videos or unnecessary libraries.
-   No paid APIs, fonts, image services or hosting dependencies.
-   Never expose secrets in client-side code.

## 5. Technical and deployment constraints

-   Inspect the existing workspace and identify framework, package
    manager, scripts, routes and deployment configuration.
-   Preserve the existing stack if a project already exists. If empty,
    choose a lightweight frontend compatible with Cloudflare Pages.
-   Keep it compatible with GitHub and Cloudflare Pages.
-   Do not deploy, buy a domain, change DNS or modify Cloudflare
    settings without explicit approval.
-   Do not claim localhost is a public website.
-   Use placeholder art only where final assets are missing; make it
    easy to replace.
-   Optimize image formats and sizes; keep bundles lean.

## 6. Required workflow

1.  Inspect the project and report the detected stack and important
    existing integrations.
2.  Build the complete website in the existing workspace; do not merely
    provide mockups or a plan.
3.  Implement all pages, reusable components, responsive layouts and
    central content data.
4.  Run available lint, type-check and production build commands.
5.  Fix errors caused by your changes.
6.  Test every route, navigation item, mobile menu, card, filter, CTA
    and empty state.
7.  Check mobile and desktop layouts, broken images, console errors,
    dead buttons and horizontal overflow.
8.  Provide a concise report: files changed, routes created, tests/build
    results, owner-supplied assets/URLs still needed, and exact
    Cloudflare Pages build/output settings if relevant.

Do not claim a test passed unless it was run. State any blockers
honestly.

## 7. Definition of done

The site is complete when it has a coherent premium identity, all routes
work, The Unsent Letters is featured accurately, content is centrally
editable, no fictional credentials or releases are shown, all visible
controls work, mobile and desktop layouts are sound, and the production
build succeeds (or any pre-existing blocker is documented).

**Final creative direction:** Make the first visit feel like entering a
small, thoughtful cinema studio. The design should be memorable but
restrained. Let the films---not flashy effects---be the stars.
