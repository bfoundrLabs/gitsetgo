# GitSetGo

The website for GitSetGo, a yearly 100-day open source collaboration by [bfoundr](https://bfoundr.com). One open source project, built together. Day 1 of the first edition is 10 April 2027.

Live at https://gitsetgo.bfoundr.com

## Run it locally

    python3 serve.py 5200

Then open http://localhost:5200. It is plain HTML, CSS and JavaScript, with one small speed build (see below).

## Files

- `index.html`: the page, including the menu and footer
- `css/style.css`: styles
- `js/site.js`: menu, countdown, timeline and scroll effects
- `js/consent.js`: cookie banner and analytics, which only load after a visitor accepts

## Speed build
After any change to `css/`, `js/` or `index.html`, run `node tools/build.mjs /path/to/this/folder` from the bfoundr-web repo. It makes `css/site.min.css` and `js/site.min.js` and puts the first-screen styles into `index.html`. Edit `css/style.css` and `js/*.js`, never the `.min` files.
