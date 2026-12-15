# Levyks Code

My portfolio, as an IDE that does not exist. Built with Vue, Reka UI and Pinia.

```sh
pnpm install
pnpm dev
pnpm test
pnpm build
```

## Where things live

| Folder | What it does |
| --- | --- |
| `src/files` | The workspace: which files exist and where they sit in the tree |
| `src/content` | The Markdown itself, one file per language |
| `src/tabs` | Open tabs: order, focus, closing, dragging, persistence |
| `src/editor` | The editor area, and one editor per kind of file |
| `src/code` | Syntax highlighting for code files |
| `src/previews` | What code files show beside their source |
| `src/markdown` | Line parser, `{expressions}`, `<Embeds />`, and text beside images |
| `src/playback` | Files that type themselves: keystrokes, timing, sound |
| `src/workbench` | Title bar, menu, status bar, and `useWorkbench`, every action a visitor can take |
| `src/i18n` | English and Portuguese messages. A missing translation is a type error |

## Adding things

- **A Markdown file:** write `src/content/<name>/{en,pt}.md`, describe it like `src/files/readme.ts`, and add it to
  `files` in `src/files/index.ts`. A path like `projects/songquiz.md` creates its folder. Add `performance` if it should
  type itself.
- **Something to try beside a file:** give it a `preview`, like `src/files/trixdb.ts`. It is only downloaded once the file is
  on screen. Text can point to it with `[text](preview:topic)`.
- **A code file:** describe it like `src/files/sagui.ts`. With a `preview`, it opens side by side with whatever component
  you give it, which is only downloaded once the file is on screen. New languages go in `src/code/highlight.ts`, and need
  an icon.
- **A new kind of file:** add it to the `WorkspaceFile` union in `src/files/types.ts`. The compiler then asks for its
  editor in `src/editor/editors.ts`, and for an icon with the same name in `src/ui/AppIcon.vue`.
- **A component inside Markdown:** register it in `src/markdown/embeds.ts` and use it as `<Name />`.
- **A link to another file:** write `[text](file:id)`. Until a file with that id exists, the console says it is coming.
- **Text beside an image:** put it on the lines right after the image, with no blank line in between.
- **A function inside Markdown:** add it to `src/markdown/expressions.ts` and call it as `{name("argument")}`.
- **A menu item:** add it to `src/commands/useMenus.ts`.

## The sagui card

`vibe-projects/sagui.rs` is a real Rust file, in `crates/sagui-card`, and its preview is that file compiled to WebAssembly.
The compiled output is committed, so the website builds without Rust. After changing the card:

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130
pnpm build:sagui
```

The card's texts are in `src/i18n/messages`, like all others: the website fills in the Rust struct `Texts`, so changing a
text or adding a language needs no rebuild.

The website shows `sagui.rs` as it is, so rebuild after changing it, or the preview will fall behind.

## The TrixDB playground

The SQL beside `vibe-projects/trixdb.md` runs on [TrixDB](https://github.com/Levyks/trixdb), compiled to WebAssembly by
`crates/trixdb-wasm`. It lives in a Web Worker, and every run gets a fresh clone of the tables in
`src/previews/trixdb/tables.ts`. The tests run every example on it.

To update TrixDB, change `rev` in `crates/trixdb-wasm/Cargo.toml`, run `cargo update` there, and then `pnpm build:trixdb`,
with the same tools as the card.
