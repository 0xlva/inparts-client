# Car Parts

A web client for a used and new car parts catalog. Visitors can find parts that fit their exact car, sellers can manage their own listings, and admins can manage the whole catalog.

This is the front end. It talks to a separate REST API: [inparts-api](https://github.com/0xlva/inparts-api).

## Features

- **Car picker**: choose manufacturer, model, generation and engine to see the parts for that car
- **Part search**: filter by manufacturer, model and generation, with paginated results
- **Hierarchical browsing**: manufacturers → models → generations → cars → parts
- **Listing management**: create, edit and delete parts, mark them as sold or relist them
- **Catalog administration**: admins can create, edit and delete manufacturers, models, generations and cars
- **Authentication**: registration, login and logout with JWT access tokens and automatic token refresh
- **Responsive UI**: mobile navigation menu and light/dark theme based on system settings

## Tech stack

- [React](https://react.dev) with [Vite](https://vite.dev)
- [React Router](https://reactrouter.com) for client-side routing
- [Lucide](https://lucide.dev) for icons
- Plain CSS with custom properties

## Getting started

You need Node.js and a running instance of the API.

```bash
npm install
npm run dev
```

The app opens at `http://localhost:5173` by default.

All requests go to the relative path `/api`, so in development Vite has to proxy it to the backend. In `vite.config.js`:

```js
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
```

To create a production build:

```bash
npm run build
npm run preview
```

## Routes

| Path | Page |
| --- | --- |
| `/` | Home: car picker, manufacturers, available parts |
| `/search` | Part search. Accepts `manufacturer`, `model` and `generation` query parameters |
| `/part/:id` | Part details, with owner and admin actions |
| `/login` | Login and registration |
| `/browse/manufacturers` | Manufacturer list |
| `/browse/manufacturers/:id/models` | Models of a manufacturer |
| `/browse/.../:modelId/generations` | Generations of a model |
| `/browse/.../:generationId/cars` | Cars of a generation |
| `/browse/.../:carId/parts` | Parts for a car |

Paths under `/browse` mirror the API's nested resource paths.

## Roles

| Action | Guest | Buyer | Seller | Admin |
| --- | :-: | :-: | :-: | :-: |
| Browse and search | ✓ | ✓ | ✓ | ✓ |
| Add parts | | | ✓ | ✓ |
| Edit, delete or mark own parts sold | | | ✓ | ✓ |
| Edit or delete any part | | | | ✓ |
| Manage manufacturers, models, generations, cars | | | | ✓ |

The UI only hides actions that a user can't perform. Permissions must be enforced by the API.

## Authentication

1. `POST /api/auth/login` returns an access token and a refresh token, which are stored in `localStorage` under `carparts.auth`.
2. Requests send the access token as `Authorization: Bearer <token>`.
3. On a `401`, the client calls `POST /api/auth/refresh` and retries the request once. Refresh tokens are single-use, so concurrent requests share one refresh call.
4. If the refresh is rejected, the tokens are cleared and the user is signed out.

The user's ID, name and role are read from the access token's `sub`, `name` and `role` claims.

## Project structure

```
public/
├── cluster_bmw.jpg       # footer background
├── rarri.webp            # login background
└── workshop.jpg          # home hero background
src/
├── pages/
│   ├── Browse.jsx        # hierarchical browsing and CRUD
│   ├── Home.jsx          # landing page and car picker
│   ├── Login.jsx         # login and registration
│   ├── PartPage.jsx      # single part view and actions
│   └── Search.jsx        # catalog search and pagination
├── api.js                # fetch wrapper, token storage, refresh logic
├── auth.jsx              # auth context and useAuth hook
├── App.jsx               # layout and routes
├── ConfirmModal.jsx      # delete confirmation
├── Modal.jsx             # <dialog>-based modal
├── Toast.jsx             # toast notifications
├── main.jsx              # entry point
└── styles.css            # global styles
```

## Deployment

The front end is deployed on Vercel, the API on Render and the database on TiDB Cloud.

The production host needs to:

- forward `/api/*` to the backend
- serve `index.html` for all other unknown paths, so client-side routes work on refresh

On Vercel both can be done in `vercel.json`:

```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://YOUR-API.onrender.com/api/:path*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```
