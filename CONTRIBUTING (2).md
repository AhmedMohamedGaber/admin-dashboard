# Contributing

Issues and pull requests are welcome. This is a demo dashboard with no backend, so changes are front-end only.

## Run it locally

```bash
npm install
npm run dev
```

Node 18 or newer. The app opens at `http://localhost:5173/admin-dashboard/`; sign in with any valid email and a password of 4 or more characters.

Before you open a pull request:

```bash
npm run build
```

The build runs the TypeScript compiler first (`tsc -b`), so a type error fails the build. There is no test suite and no linter yet, so type-checking and a manual pass over the pages are the checks.

## Branches and commits

- Branch from `main`, name it for the change: `fix/orders-pagination`, `feat/command-palette`.
- One topic per branch. Do not mix a rename with a feature.
- Commit messages are a single imperative line under about 72 characters: "Fix the pager on the customers table", not "fixed stuff" or "WIP". Add a body when the reason is not obvious from the diff.
- Keep commits focused. A commit that touches five unrelated files is hard to review.

## Pull requests

- Say what changed and why, and what you checked by hand.
- Include a screenshot for anything visual, at desktop width and at 390px wide.
- Keep the diff to the change. Reformatting unrelated code makes review slower.
- If you change behaviour, say so explicitly in the description.

## What will be merged

- Fixes for real bugs, with the steps to reproduce them.
- Accessibility work: keyboard paths, focus states, labels, contrast.
- Responsive fixes for narrow screens.
- Performance work that does not trade away behaviour.
- New features that fit the existing structure and design language. Open an issue first so we can agree on the shape.

## What will not be merged

- New runtime dependencies for things the app already does by hand. Charts, icons and the command palette are written in the repo on purpose; framer-motion is the one animation dependency and it stays.
- Changes to the visual language: the spacing scale, type scale, colours and card treatment are settled.
- Anything that adds a backend, an API key or a network request at runtime. The app is deliberately offline and local.
- Reformatting, reordering or renaming unrelated files.
- Copy or data that pretends the demo is a real product, such as fake metrics or invented customers in the seed data.

## Licence

By contributing you agree that your contribution is licensed under the MIT licence in [LICENSE](LICENSE).
