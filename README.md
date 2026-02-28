# Noto

Noto is a workspace-based planning app that turns boards, notes, and team flow into a more tactile, design-forward experience.

It combines multi-board planning, sticky-note style task management, workspace isolation, collaborator-aware notes, and a studio-inspired UI built on Next.js and MongoDB.

## Why Noto

Most planning tools feel structurally similar. Noto pushes in a different direction:

- workspace-scoped boards and data isolation
- tactile sticky-note cards instead of flat task rows
- kanban lanes with drag-and-drop flow
- collaborator-aware task assignment
- board themes that change the feel of the workspace
- a guided board creation wizard with templates and starter notes

## Current Product Surface

### Core
- Authentication with Mongo-backed sessions
- Workspaces
- Multi-board planning
- Personal and collaborative boards
- Shared collaborator names within a workspace
- Notes with assignee, priority, due date, labels, and checklist support
- Persistent lane ordering

### Pages
- Public landing page
- Workspace dashboard
- Board studio
- Templates
- Activity
- Focus mode

### UX
- Drag-and-drop between lanes
- Compact and comfortable density modes
- Board creation wizard
- Theme-based board worlds: `Sunset`, `Lagoon`, `Mint`, `Aurora`
- Studio-style visual system across app, auth, and detail views

## Tech Stack

- [Next.js 16](https://nextjs.org/)
- React 19
- Tailwind CSS 4
- MongoDB + Mongoose
- `@hello-pangea/dnd`
- `framer-motion`
- `lucide-react`

## App Routes

### Public routes
- `/`
- `/login`
- `/signup`

### Authenticated routes
- `/app/dashboard`
- `/app/boards`
- `/app/templates`
- `/app/activity`
- `/app/focus`

## Quick Start

### Requirements
- Node 20
- MongoDB running locally or a reachable MongoDB instance

### Environment

Create `.env.local` if you want to override the default database connection:

```bash
MONGODB_URI=mongodb://localhost:27017/kanban-canvas
```

If `MONGODB_URI` is not set, Noto falls back to:

```bash
mongodb://localhost:27017/kanban-canvas
```

### Install dependencies

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```

## Data Model

Current relationship model:

`User -> Workspace -> Board -> Note`

Main collections:
- `users`
- `sessions`
- `workspaces`
- `boards`
- `notes`

## Project Notes

- Collaborators are currently stored as names, not full workspace member records.
- Workspace pages and board pages share the same authenticated session model.
- Activity is currently inferred from board and note timestamps, not a dedicated activity log.
- The app is optimized for local development with MongoDB and the Next.js App Router.

## Roadmap

Likely next steps:

- Workspace invites and real member records
- Roles and permissions
- Dedicated activity history
- Template deep-linking and richer setup flows
- Stronger focus / presentation modes
- More advanced collaboration features

## Repo-Friendly Follow-Up

If you publish this repo publicly, the next useful README additions would be:

- screenshots or GIFs
- deployment instructions
- architecture diagram
- contribution guidelines
- license
