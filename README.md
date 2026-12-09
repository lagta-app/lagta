# Lagta website

Static site for [Lagta](https://lagta-app.github.io/lagta/), served by GitHub Pages from this branch's root.
No dependencies: plain HTML + CSS + a little JS.

## Edit, build, publish
The `.html` pages are **generated**. Don't edit them by hand:

| What | Where |
|---|---|
| Landing page copy (ar / en / hi / ur) | `strings/<lang>.json` |
| Landing page layout | `landing.template.html` |
| Privacy policy / terms text | `legal/<page>.html` (wrapped by `legal.template.html`) |
| Design system: colours, type, components, motion | `assets/lagta.css` |
| Behaviour (nav, scroll reveal, step switcher) | `assets/lagta.js` |

```sh
python3 build.py   # writes index/en/hi/ur.html + privacy/terms pages
git commit -am "..." && git push   # live in about a minute
```

CSS/JS links carry a content hash (`?v=`), so browsers never mix a new page with an old cached stylesheet.

## Rules
- Speed and competitor numbers must be ones we measured.
- If you change the legal text, update the "updated" date at the top of that file in `legal/`.
