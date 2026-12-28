# Contribution Guidelines

Thank you for considering to help this project.

We welcome all support, whether on bug reports, feature requests, code, design, reviews, tests, documentation, and more.

Please note that this project is released with a [Contributor Code of Conduct](/docs/CODE_OF_CONDUCT.md). By participating in this project you agree to abide by its terms.

## Discussing the editor's behavior

The behavior of this editor is heavily inspired by prior art. If you want to discuss changing how the editor behaves, please take some time to consider how other editors operate. We specifically refer to:

- [ ] [Microsoft Word](https://products.office.com/en/word)
- [ ] [Microsoft Word Online](https://office.live.com/start/Word.aspx)
- [ ] [Google Docs](https://docs.google.com/)
- [ ] [Apple Pages](https://www.apple.com/lae/pages/)
- [ ] [Dropbox Paper](https://www.dropbox.com/paper)
- [ ] [Gmail](https://www.google.com/gmail/)
- [ ] [TinyMCE](https://www.tinymce.com/)
- [ ] [CKEditor](https://ckeditor.com)
- [ ] [Trix](https://trix-editor.org)
- [ ] [Quill](https://quilljs.com/)
- [ ] [Slate](http://slatejs.org/)
- [ ] Other [Draft.js editors](https://github.com/nikgraf/awesome-draft-js)

## Development

### Install

> Clone the project on your computer, and install [Node](https://nodejs.org). This project also uses [nvm](https://github.com/creationix/nvm).

```sh
nvm install
# Install the pnpm version pinned in package.json.
npm install --global pnpm@12.18.0
# Then, install all project dependencies.
pnpm install --frozen-lockfile
# Set up a `.env` file with the appropriate secrets.
touch .env
```

The install runs `vp config --no-agent` to set up the Vite Plus pre-commit hook.
Run `pnpm run prepare` to reinstall it in an existing checkout.
The hook formats and lints staged files, then checks whitespace.
Code, snapshot and dependency changes also run the unit and editor property tests.
CI runs the full suite, including story smoke tests, benchmarks, production builds and browser tests.

The workspace uses pnpm’s global virtual store. Its package extensions supply missing dependencies for draftjs-filters 3.0.3 and Formik 1. They only apply to this workspace.

### Working on the project

> Everything mentioned in the installation process should already be done.

```sh
# Make sure you use the correct node version.
nvm use
# Start the server and the development tools.
pnpm run start
# Runs linting.
pnpm run lint
# Re-formats all of the files in the project (with Prettier).
pnpm run format
# Run tests in a watcher.
pnpm run test:watch
# Run test coverage
pnpm run test:coverage
# Open the coverage report with:
pnpm run report:coverage
# Open the file size report with:
pnpm run report:size
# Open the package contents report with:
pnpm run report:package
# View other available commands with:
pnpm run
```

### Tests and builds

Run `pnpm test:ci` for linting, type checks, Vitest coverage, production builds and browser tests. Vite+ runs Oxlint, Vitest and the library build. Storybook 10 supports React 16. Its optional Vite+ peer range predates Vite+ 1, so pnpm reports a warning. Keep React, React DOM and Draft.js on their existing versions.

Run `pnpm test` for unit, story smoke, benchmark and editor property tests. Browser tests serve the static Storybook build on an ephemeral loopback port. Rebuild after editing the stories or editor.

```sh
pnpm build:storybook
pnpm test:integration
pnpm test:properties
pnpm test:bombadil
```

[Hegel](https://github.com/hegeldev/hegel) generates and shrinks examples. The editor suite in `src/api/editor.property.test.ts` checks selection direction, Unicode, markdown, paste filtering, links, atomic blocks, command prompts, control configuration and edit histories. The browser suite in `tests/integration/formatting.test.js` compares toolbar actions with a set of active styles, checks the saved ranges and reloads the editor. Hegel stores local failures in `.hegel/`.

[Bombadil](https://bombadil.bot) explores the integration story in headless Chrome. It combines typing, selection, keyboard shortcuts, toolbar clicks and dialog inputs. The properties in `tests/integration/editor.bombadil.ts` check editor availability, block identities, dialog count, saved ranges, entity references and nesting. This exploratory suite runs separately from CI. It can expose intermittent editor crashes and invalid atomic blocks. The default time budget is 15 seconds. A violation fails the Vitest test and prints the action sequence and trace path.

```sh
BOMBADIL_TIME=2m pnpm test:bombadil
pnpm exec bombadil browser inspect /path/to/trace.bin
BOMBADIL_TRACE=/path/to/trace.bin pnpm test:bombadil
```

Replay uses a fresh local server. Timing differences can cause divergence, so retain the original trace for inspection.

### Releases

- Make a new branch for the release of the new version.
- Update the [CHANGELOG](CHANGELOG.md).
- In the CHANGELOG, update documentation links to point at the correct version.
- Update the version number in `package.json`, following semver.
- Make a PR and squash merge it.
- Back on the main branch with the PR merged, follow the instructions below.

```sh
pnpm run dist
pnpm run report:size
pnpm run report:package
pnpm publish
```

- Finally, go to GitHub and create a release and a tag for the new version.
- Done!

> As a last step, you may want to go update the [Draftail Playground](https://github.com/thibaudcolas/draftail-playground) to this new release to check that all is well in a fully separate project.
