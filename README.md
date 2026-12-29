# Black Hole Haulers website

Junk removal site with an instant estimate and pickup request form. Plain HTML, CSS and JavaScript, so there is nothing to build or install.

## Before going live

Open `js/config.js` and set:

1. `phone` and `email`. The call and text buttons appear once the phone is set.
2. `formEndpoint`. Create a form at formspree.io and paste its URL. Until then, customers finish by texting or emailing you the request the form wrote for them.
   Photo uploads need a paid Formspree plan. On a free plan the request still arrives, without the photos, and says so.

Then submit one test request and check that it arrives.

## Changing prices

All prices, items, extra fees and cities are in `js/config.js`. Each item's `cuFt` is a rough guess at truck space. Adjust it after real jobs.

## Colors

Every color is named at the top of `css/site.css`. Violet carries the page, sand warms it, and orange is only for buttons and the junk in the truck. The system follows the home-services guidance in github.com/nextlevelbuilder/ui-ux-pro-max-skill: one main color family, one accent kept for actions.

## Adding your own job photos

Put the pictures in `photos/`, then list each one under `jobPhotos` in `js/config.js`. A "Recent jobs" section appears by itself. The pictures there now are stock photos; see `photos/CREDITS.md`.

## Publishing with GitHub Pages

1. Put these files at the top level of a GitHub repository.
2. In the repository, open Settings, then Pages.
3. Choose "Deploy from a branch", pick `main` and `/ (root)`, and save.

## Files

- `index.html`: page content
- `css/site.css`: styling
- `js/config.js`: contact details, prices, items
- `js/estimate.js`: price math
- `js/app.js`: form behavior
- `js/fx.js`: animations. Delete its script tag to turn all motion off.
- `js/vendor/`: GSAP 3.15.0 and ScrollTrigger, github.com/greensock/GSAP, under the GSAP standard no-charge license (gsap.com/standard-license). Keep the notices at the top of those files.
- `fonts/`: Unbounded and Hanken Grotesk, both under the SIL Open Font License
