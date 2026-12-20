# Anshu Lal Gupta — portfolio

**Live at https://anshulalgupta18.github.io/Portfolio/**

A hand-built static site: one HTML page, one stylesheet, one script. No framework, no build step, no analytics.

```
index.html            the page (all content lives here)
css/style.css         design: light/dark themes, responsive layout
js/main.js            pipeline animation, Plain/Technical switch, galleries, lightbox
assets/img/           redacted product screenshots (WebP + thumbnails)
assets/og-image.png   the preview card shown when the link is shared on LinkedIn/WhatsApp
assets/favicon.svg    tab icon
assets/Anshu_Lal_Gupta_Resume.pdf
```

## See it on your computer

Double-click `index.html`, or run a tiny local server from this folder:

```
python -m http.server 8000
```

Then open http://localhost:8000.

## How it is hosted

GitHub Pages serves the `main` branch of https://github.com/ANSHULALGUPTA18/Portfolio. **Every push to `main` updates the live site** within a minute or two:

```
git add -A
git commit -m "Describe the change"
git push
```

The link-preview tags in `index.html` (`og:url`, `og:image`, `canonical`) point at `https://anshulalgupta18.github.io/Portfolio/`. If the address ever changes (for example, a custom domain or renaming the repo), update them too, then re-check the preview with LinkedIn's Post Inspector (https://www.linkedin.com/post-inspector/).

Put the link in your LinkedIn *Featured* section, your GitHub profile, your résumé header and your email signature.

**Want a shorter address?** Rename the repository to `ANSHULALGUPTA18.github.io` (Settings → General) and the site moves to `https://anshulalgupta18.github.io/`. Update the three tags above when you do.

## Common changes

| Change | Where |
|---|---|
| Hide the green "Open to AI & backend roles" badge | `index.html`: delete the `<span class="status">…</span>` line in the hero |
| Update the résumé | replace `assets/Anshu_Lal_Gupta_Resume.pdf` (keep the same file name) |
| Change the accent colour | `css/style.css`: `--accent` near the top (both the light and dark blocks) |
| Edit the hero animation text | `js/main.js`: the `PIPES` object |
| Add a project | copy one `<article class="case">…</article>` block in `index.html` |

## Confidentiality: please read

- **The bid-management platform is unreleased.** Its name is withheld, and its screenshots are **not published**. They wait in `_unpublished/`, which `.gitignore` keeps out of the repository. If your manager says they can be shown, follow the steps at the top of `_unpublished/bid-gallery.html` (move the images back, paste one block, push). "WinRubric" is already blurred in all of them.
- RC Pricing and Resume Formatter Pro are named because your résumé already names them. Client rates, colleague names and emails, and client contact details are blurred, and internal URLs are cropped out. The User Management screen and the client pricing chats were left out completely.
- Your phone number is on the downloadable résumé but deliberately **not** on the page itself, so it isn't scraped by bots.
- Never add anything from `project-status-update/` or any `secrets.env` file to this repository.
