# Nemantoda Labs Website

Static website for Nemantoda Labs.

## Run locally

```bash
cd nemantoda-labs-site
python -m http.server 5176
```

Open http://127.0.0.1:5176/

## Structure

- `index.html` — Home
- `about/`, `services/`, `work/`, `contact/`, `join-us/` — Site pages
- `assets/` — JS/CSS components (tunnel, lanyard, orbit images, folder, scroll steps, etc.)
- `styles.css` — Global styles
- `script.js` — Shared content/config and page behavior

## Deploy (GitHub Pages)

1. Push this repository to GitHub.
2. In GitHub repo settings: **Settings → Pages**.
3. Set **Source** to “Deploy from a branch”.
4. Select branch `main` (or `master`) and folder `/ (root)`.
5. Save. The site will be published at the GitHub Pages URL.

## Before launch

- Replace placeholder contact details in `script.js` (`BRAND.email`, `BRAND.linkedin`, `BRAND.instagram`, `BRAND.location`).
- Add real project/case-study files and details.
- Confirm domain, favicon/social metadata, and final copy.
