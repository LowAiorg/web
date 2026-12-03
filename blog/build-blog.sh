#!/usr/bin/env bash
# build-blog.sh — the lowAI blog (Hugo source, lowAI repo: blog/).
# The built HTML is committed into this directory's root (no /public segment)
# and ships with the repository root that GitHub Pages serves.
# Drafts (draft:true) stay here and are never built.
#
#   ./build-blog.sh serve      # live preview incl. drafts → http://localhost:1313/
#   ./build-blog.sh build      # build in place (production; drafts excluded)
#   ./build-blog.sh publish    # build + commit + push the built blog
#
# New post:  hugo new posts/my-article.md  → starts draft:true. Flip to draft:false to publish.
set -euo pipefail

ROOT="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"
LOWAI="$(cd "$ROOT/.." && pwd)"

command -v hugo >/dev/null || {
  echo "need 'hugo' (extended) — https://gohugo.io/installation/"; exit 1; }
command -v rsync >/dev/null || { echo "need 'rsync'"; exit 1; }

# Build into a temp dir, then rsync into $ROOT --delete, protecting the source
# files (content/, layouts/, themes/, archetypes/, config, scripts, README).
build() {
  local tmp
  tmp="$(mktemp -d)"
  hugo --source "$ROOT" --destination "$tmp" --minify
  touch "$tmp/.nojekyll"
  rsync -a --delete "$tmp/" "$ROOT/" \
    --exclude 'content' --exclude 'layouts' --exclude 'themes' \
    --exclude 'archetypes' --exclude 'hugo.toml' --exclude 'build-blog.sh' \
    --exclude 'README.md' --exclude '.gitignore' --exclude 'resources' \
    --exclude '.hugo_build.lock'
  rm -rf "$tmp"
  echo "built $ROOT"
}

case "${1:-build}" in
  serve)
    exec hugo server -D --source "$ROOT" ;;
  build)
    build ;;
  publish)
    build
    git -C "$LOWAI" add blog
    git -C "$LOWAI" commit -m "blog: publish built output"
    git -C "$LOWAI" push origin main
    echo "published → https://lowai.org/blog/" ;;
  *)
    echo "usage: build-blog.sh [serve|build|publish]"; exit 1 ;;
esac
