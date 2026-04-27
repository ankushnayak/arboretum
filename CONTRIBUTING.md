# Contributing to arboretum

Thanks for helping improve `arboretum`.

## Before you start

- Read the README for setup instructions
- Search existing issues before opening a new one
- Keep pull requests focused on one change when possible
- Prefer issues that are clearly reproducible or clearly scoped

## Development workflow

1. Fork the repository and create a branch for your work.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and configure your own local secrets.
4. Run `npm run dev` while developing.
5. Run `npm run typecheck` and `npm run build` before opening a pull request.

## What makes a good first contribution

- A bug fix with a clear reproduction path
- A docs improvement that removes ambiguity for new users
- A small UI improvement that does not change the data model
- A focused refactor that keeps behavior the same but improves readability

## Pull requests

- Explain what changed and why
- Include screenshots for UI changes when helpful
- Mention any database or environment variable changes
- Be respectful in review discussions
- Keep pull requests small enough to review without guesswork

## Good first contributions

- Bug fixes
- Documentation improvements
- Accessibility improvements
- Tests and developer experience improvements
- Small UI polish updates

## Issues and discussions

- Use issues for bugs, feature requests, and scoped implementation ideas
- Include repro steps, screenshots, or example data when you can
- If you are unsure whether to build something, open an issue first and discuss the shape of it
