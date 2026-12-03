# lowAI docs

The docsify wiki served at **https://lowai.org/docs/** — a local, private and more human AI.

- **Homepage:** `wiki.md` (the standard docsify file; no sidebar).
- **No build step.** Add a `.md` file to this folder and link it from `wiki.md`.
- **Section URLs:** every `##` heading gets a direct route, e.g.
  `/docs/#/wiki?id=what-lowai-is`.
- **Vendor:** docsify, search, copy-code, docsify-edit and Turndown live in
  `vendor/`; nothing is loaded from a CDN.

## Edit and save

Every page has an **✎ Edit / copy** button.

### On lowai.org

The editor opens, but there is no save API. **Save** becomes **Copy Markdown**:
the edited page is converted back to Markdown and copied to the clipboard, ready
to paste into a pull request.

### Locally, with real saves

```bash
python3 docs/serve_edit.py --root . --editable docs
# open http://127.0.0.1:8642/docs/
```

The save server writes the `.md` file with a backup in `~/.cache/docsify-edit/`,
checks a SHA-256 baseline, and refuses paths outside `docs/`. On localhost the
same button is **Save**.

## Files

```
docs/
├── index.html      # docsify config: homepage wiki.md, no sidebar
├── wiki.md         # the main page
├── favicon.svg
├── serve_edit.py   # local static server + save API
└── vendor/         # docsify + docsify-edit + Turndown + vue.css
```

The folder is served directly at `/docs/`; the source of truth is this folder.
