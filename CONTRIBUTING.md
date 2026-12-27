# Contributing

1. Fork the repository and create a branch.
2. `npm ci`, then `npm run dev`.
3. Before opening a pull request, run `npm run lint`, `npm run typecheck`, `npm test` and `npm run test:e2e`.
4. For interface changes, also try a phone-sized screen and describe what you tested.

## Where things go

- Game rules belong in `src/domain` and must not touch the DOM. Add a unit test.
- Browser APIs belong in `src/services`.
- Behaviour shared by screens belongs in `src/components`.
- A new screen needs a class in `src/screens`, a template, a stylesheet, and an entry in `ScreenName` and `src/app/screens.ts`.

Please don't edit version numbers; the Deploy workflow does that and writes the version notes from your commit messages.

`scripts/badges.mjs` draws the README badges; no outside badge service is used. They follow new versions by themselves.
