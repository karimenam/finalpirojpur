# EK’s info & Tech

A bilingual React and TypeScript website for EK’s info & Tech, with service listings, news, inquiry forms, and the Pirojpur community portal.

## Requirements

- Node.js 22.12.0 or newer
- npm

## Local development

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The development server serves both the Vite website and the Express API. It creates local JSON data and uploaded files under `server/data/` and `server/uploads/`; these runtime directories are intentionally excluded from Git.

## Checks

```sh
npm run lint
npm run build
```

`lint` runs the TypeScript compiler without emitting files. `build` creates the static frontend bundle in `dist/`.

GitHub Actions runs the install, type-check, and production build on pushes and pull requests to `main`. Deployment is not configured.

## Deployment note

The site depends on the Express API for inquiries, news administration, community posts, and persistent uploads. A static hosting deployment of `dist/` alone will not provide those APIs or durable storage. Choose and configure a backend and persistent storage before publishing the site; the current GitHub workflow only verifies and builds the project.

## Environment

The server reads `.env` when present. See [.env.example](.env.example) for the available settings. Keep real credentials in local environment files or hosting secrets, never in Git.
