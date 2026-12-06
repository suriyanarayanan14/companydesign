# COGRISS motion upgrade

This update adds a shared, dependency-free motion layer to the existing Next.js site.

## Included
- Scroll progress bar at the top of every route.
- IntersectionObserver-based reveal choreography for page sections, service rows, cards, portfolio items, process steps, testimonials and team cards.
- Staggered entrances for repeated content.
- Hero headline and supporting-content entrance sequence.
- Subtle hover depth, image zoom, link movement and card lift interactions.
- Responsive adjustments and `prefers-reduced-motion` support.

## Implementation
- `components/motion-system.tsx` owns viewport observation and scroll progress updates.
- `app/layout.tsx` mounts the motion system globally, so it applies to all routes.
- `app/globals.css` contains the motion tokens, transitions and keyframes.

No animation library or additional runtime dependency is required. Existing page content, routes, assets and design system are preserved.

## Business transformation storytelling update
- Added four homepage storytelling experiences: digital marketing and lead management, website/software development, AI automation, and UI/UX design.
- Each story moves through three scroll chapters: the traditional/manual challenge, the digital transformation, and the connected workflow or improved experience.
- A sticky visual stage updates as the visitor scrolls through each chapter. The visuals are lightweight HTML/CSS illustrations, not static stock screenshots.
- Each story includes business-focused explanation copy and a link to the related service page.
- Illustrative dashboard figures are labelled as illustrative; they are not presented as COGRISS customer results.
- Mobile layouts use a compact sticky visual and stacked story chapters; reduced-motion preferences disable decorative motion.
