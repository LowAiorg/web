# lowAI docs

**Initiative for a local, private and more human AI.** Local, free and frugal by default. AI saves us effort; we save AI effort.

*La IA nos ahorra esfuerzo. Nosotros ahorramos esfuerzo a la IA.*

This wiki is the working documentation for [lowAI](https://lowai.org) — a
community for local, free and frugal AI, and the home of **Atenia**, a 100% local
LLM agent.

## What lowAI is

lowAI is a bet on **less**: less cloud, less cost, less consumption, less lock-in.
The project starts from four everyday constraints — low cost, low consumption,
tiny house, simple living — and asks what AI looks like when it has to fit them.

- **Local.** The model and the data stay on your machine. No key, no subscription,
  no lock.
- **Frugal.** Atenia runs inside one small envelope: around **8 GB of RAM**, open
  formats, export anytime.
- **Free.** Free to use, free to inspect, free to leave.
- **For everyone.** A community, not a private club; the tools are meant to be
  understood and repeated.

## Atenia

Atenia is the first prototype: a 100% local LLM agent. It is the proof that the
constraints are not a downgrade — they are a different design brief.

- One local agent, no metered API behind it.
- Open formats you can export and keep.
- A small footprint, so it fits a normal machine.

The public landing lives at [lowai.org](https://lowai.org). The source and the
community live at [github.com/LowAiorg](https://github.com/LowAiorg).

## Docs map

- [Why lowAI](#/why/why)
- [Community](#/community/community)
- [Tools · Inference engine](#/tools/inference-engine)
- [Tools · Context Management Systems](#/tools/context-management-systems)
- [What lowAI is](#/wiki?id=what-lowai-is)
- [Atenia](#/wiki?id=atenia)
- [How it stays local](#/wiki?id=how-it-stays-local)
- [Editing this wiki](#/wiki?id=editing-this-wiki)
- [Blog](/blog/)
- [GitHub](https://github.com/LowAiorg)

Add a Markdown file to this folder and link it here; docsify serves it at
`/docs/<file>.md` without a build step. There is **no sidebar** by design: the
wiki is a single column and every `##` heading has a direct URL.

## How it stays local

The point is not to hide the cloud; it is to make it optional.

- **No account.** The site and the docs are static.
- **No tracker.** The only network calls are the pages themselves and the public
  supporter feeds you choose to open.
- **No lock.** The formats are open and the files are yours.
- **No meter.** One machine, one model, one bill you already pay.

## Editing this wiki

Every page has an **✎ Edit / copy** button.

- **On lowai.org** the edit is open, but the Save button does not write to the
  server. It converts the page back to Markdown and **copies it to your
  clipboard**, so you can paste it into the `.md` file in a pull request.
- **Locally**, run the save server and the same button writes the Markdown file:

```bash
python3 public/docs/serve_edit.py --root public --editable docs
# open http://127.0.0.1:8642/docs/
```

The editor preserves untouched blocks byte-for-byte, keeps YAML front-matter and
HTML comments, and checks a SHA-256 baseline so a stale tab cannot overwrite a
newer file.

## Contributing

Small, concrete changes are welcome.

1. Open an issue at [github.com/LowAiorg/web](https://github.com/LowAiorg/web).
2. Edit the Markdown in `public/docs/` (or use the copy button above).
3. Keep the docs short and testable; link the source you used.
4. For site changes, run `npm install`, `npm run dev`, then `npm run build`.

The blog is at [/blog/](/blog/); the site itself is at [lowai.org](https://lowai.org).
