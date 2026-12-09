#!/usr/bin/env python3
"""Builds the four landing pages (index/en/hi/ur.html) from one template.

Edit copy in strings/*.json, layout in landing.template.html, styles in
assets/lagta.css. Then run:  python3 build.py
The generated .html files are committed (GitHub Pages serves them as-is).
"""
import hashlib
import json
import re
import pathlib
import string

HERE = pathlib.Path(__file__).parent


def file_version(name):
    """Short content hash, appended as ?v= so browsers never mix a new page with a cached old stylesheet."""
    return hashlib.sha1((HERE / "assets" / name).read_bytes()).hexdigest()[:8]


VERSIONS = {"css_v": file_version("lagta.css"), "js_v": file_version("lagta.js"), "icon_v": file_version("icon.svg")}

PAGES = [
    # lang, dir, output, strings file, screenshot set, Google Fonts families
    ("ar", "rtl", "index.html", "ar", "ar", "IBM+Plex+Sans+Arabic:wght@400;500;600;700"),
    ("en", "ltr", "en.html", "en", "en", "Plus+Jakarta+Sans:wght@400;500;600;700;800"),
    ("hi", "ltr", "hi.html", "hi", "en", "Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@700;800"),
    ("ur", "rtl", "ur.html", "ur", "en", "Noto+Nastaliq+Urdu:wght@400;600;700&family=IBM+Plex+Sans+Arabic:wght@400;600;700"),
]

LANGS = [("index.html", "ar", "العربية"), ("en.html", "en", "English"),
         ("hi.html", "hi", "हिन्दी"), ("ur.html", "ur", "اردو")]


def lang_menu(current):
    items = []
    for href, code, name in LANGS:
        cur = ' aria-current="page"' if code == current else ""
        items.append(f'<li><a href="{href}" hreflang="{code}" lang="{code}"{cur}>{name}</a></li>')
    return "\n          ".join(items)


def li(items, icon):
    return "\n".join(f"<li>{icon}<span>{t}</span></li>" for t in items)


def faq(items):
    return "\n".join(
        f'<details class="reveal"><summary>{q}</summary><p>{a}</p></details>' for q, a in items)


def main():
    tpl = string.Template((HERE / "landing.template.html").read_text(encoding="utf-8"))
    icons = json.loads((HERE / "strings" / "icons.json").read_text(encoding="utf-8"))
    for lang, direction, out, sfile, shots, fonts in PAGES:
        s = json.loads((HERE / "strings" / f"{sfile}.json").read_text(encoding="utf-8"))
        current_name = next(n for _, c, n in LANGS if c == lang)
        alternates = "\n".join(
            f'<link rel="alternate" hreflang="{c}" href="https://lagta-app.github.io/lagta/{h if h != "index.html" else ""}">'
            for h, c, _ in LANGS)
        ctx = {k: v for k, v in s.items() if isinstance(v, str)}
        ctx.update({k: v for k, v in icons.items()})
        ctx.update(VERSIONS)
        ctx.update(
            lang=lang, dir=direction, fonts=fonts, shots=shots, alternates=alternates,
            lang_menu=lang_menu(lang), lang_name=current_name,
            bad_list=li(s["bad_list"], icons["i_x"]),
            good_list=li(s["good_list"], icons["i_check"]),
            price_list=li(s["price_list"], icons["i_check"]),
            faq=faq(s["faq"]),
        )
        html = tpl.substitute(ctx)
        (HERE / out).write_text(html, encoding="utf-8")
        print("wrote", out)
    build_legal(icons)


# Legal pages exist in Arabic and English; the text itself lives in legal/<doc>.html.
LEGAL = [
    # doc, lang, dir, home page, fonts, sibling doc in the other language
    ("privacy", "ar", "rtl", "index.html", PAGES[0][5], "privacy-en"),
    ("privacy-en", "en", "ltr", "en.html", PAGES[1][5], "privacy"),
    ("terms", "ar", "rtl", "index.html", PAGES[0][5], "terms-en"),
    ("terms-en", "en", "ltr", "en.html", PAGES[1][5], "terms"),
]
LEGAL_UI = {
    "ar": {"back_home": "العودة إلى الرئيسية", "toc_label": "المحتويات"},
    "en": {"back_home": "Back to home", "toc_label": "Contents"},
}


def build_legal(icons):
    tpl = string.Template((HERE / "legal.template.html").read_text(encoding="utf-8"))
    for doc, lang, direction, home, fonts, sibling in LEGAL:
        s = json.loads((HERE / "strings" / f"{lang}.json").read_text(encoding="utf-8"))
        src = (HERE / "legal" / f"{doc}.html").read_text(encoding="utf-8")
        meta = dict(re.findall(r"<!-- (\w+): (.*?) -->", src))
        body = re.sub(r"<!-- \w+: .*? -->\n", "", src)
        toc, n = [], [0]

        def anchor(m):
            n[0] += 1
            text = re.sub(r"<.*?>", "", m.group(1))
            label = re.sub(r"^\d+\.\s*", "", text)
            toc.append(f'      <li><a href="#s{n[0]}">{label}</a></li>')
            return f'<h3 id="s{n[0]}">{m.group(1)}</h3>'

        body = re.sub(r"<h3>(.*?)</h3>", anchor, body)
        other = {"ar": ("العربية", doc if lang == "ar" else sibling),
                 "en": ("English", doc if lang == "en" else sibling)}
        cur = ' aria-current="page"'
        menu = "\n          ".join(
            f'<li><a href="{f}.html" hreflang="{c}" lang="{c}"{cur if c == lang else ""}>{name}</a></li>'
            for c, (name, f) in other.items())
        is_privacy = doc.startswith("privacy")
        ctx = {k: v for k, v in s.items() if isinstance(v, str)}
        ctx.update(icons)
        ctx.update(VERSIONS)
        ctx.update(LEGAL_UI[lang])
        ctx.update(
            doc=doc, lang=lang, dir=direction, fonts=fonts, home=home,
            page_title=meta["title"], heading=meta["heading"], updated=meta["updated"],
            lang_name=other[lang][0], lang_menu=menu, toc="\n".join(toc), body=body,
            privacy_current=' aria-current="page"' if is_privacy else "",
            terms_current="" if is_privacy else ' aria-current="page"',
            i_arrow_back=icons["i_arrow"].replace('class="flip"', 'class="back-ico"'),
        )
        (HERE / f"{doc}.html").write_text(tpl.substitute(ctx), encoding="utf-8")
        print("wrote", f"{doc}.html")


if __name__ == "__main__":
    main()
