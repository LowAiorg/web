# blog (lowAI)

Hugo source **and** built output for the lowAI blog. The built HTML is written
into this directory's root (no `/public` segment) and served at
**https://lowai.org/blog/**.

- **Source of truth:** `blog/` (this folder).
- **Theme:** `lowailite` — one stylesheet, zero JS, light/dark via the OS.
- **Hugo extended** is required.

## Write

```bash
hugo new posts/my-post.md    # starts draft: true
./build-blog.sh serve        # preview WITH drafts → http://localhost:1313/
```

- `draft: true` → not built. It stays in the repo; this repository is public,
  so treat a draft as visible in git even though the site does not render it.
- `draft: false` → included in the next build.

## Publish

```bash
./build-blog.sh build     # regenerate the built HTML in blog/ (production, no drafts)
./build-blog.sh publish   # build + commit + push the built blog
```

`publish` commits and pushes `blog/` to `origin/main`; GitHub Pages serves it at
`/blog/`. The rest of the Astro site is deployed separately with
`npm run build && npm run publish`.

## Structure

```
blog/
├── hugo.toml              # baseURL https://lowai.org/blog/, theme lowailite
├── content/posts/         # the posts (.md)
├── themes/lowailite/      # the theme (layouts + one CSS file)
├── archetypes/default.md  # new post: draft: true
├── build-blog.sh          # serve · build · publish
├── index.html, posts/, tags/…  # built HTML (committed, served at /blog/)
└── README.md
```

Content licence: **CC BY-SA 4.0** unless a post says otherwise.
