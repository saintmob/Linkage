# Spatial Linkage

Spatial Linkage is a multi-device interactive canvas experiment. Open the same URL on multiple phones, tablets, or browser windows, arrange the screens, and the app treats them as one shared visual space. Particles, shots, and calibration changes are synchronized through Socket.IO.

## Features

- Multi-device screen linking through a shared Socket.IO session
- Horizontal or vertical screen arrangement
- Per-device calibration controls for changing screen order
- Shared particle world rendered on canvas
- Cross-device click-to-shoot interaction
- English and Chinese UI text selected from the browser language
- Single Express server for local development and production static hosting

## Tech Stack

- React 19
- Vite 6
- TypeScript
- Tailwind CSS 4
- Express
- Socket.IO
- Motion

## Prerequisites

- Node.js 20 or newer
- npm

## Local Development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

To test the multi-device flow on one machine, open the URL in multiple browser windows. To test with physical devices, make sure they are on the same network and open the host machine's LAN address, for example:

```text
http://192.168.1.10:3000
```

The server listens on `0.0.0.0`, so LAN devices can connect when the local firewall allows inbound traffic.

## Usage

1. Open the app on the first device.
2. Open the same URL on another device or browser window.
3. Click **Arrange Screens** to calibrate the relative order.
4. Use the arrows to move the current screen in the sequence.
5. Toggle between horizontal and vertical arrangement when needed.
6. Click anywhere on a screen to shoot a particle into the shared world.
7. Use **Reset** to restore the default connection order.

Each browser stores a local device identifier in `localStorage`. Clearing site data makes that browser appear as a new device.

## Environment Variables

The app can run locally without extra configuration.

Optional variables:

| Variable | Purpose |
| --- | --- |
| `PORT` | Server port. Defaults to `3000`. |
| `VITE_SOCKET_URL` | Socket.IO endpoint for split frontend/backend deployments. Defaults to the current host. |
| `DISABLE_HMR` | Set to `true` to disable Vite HMR. |

The `.env.example` file still contains AI Studio template variables. They are not required for the current local multi-device experience.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express + Vite development server. |
| `npm run start` | Alias for the same server entrypoint. |
| `npm run build` | Build the Vite frontend into `dist`. |
| `npm run preview` | Preview the built Vite app. |
| `npm run lint` | Run TypeScript type checking with `tsc --noEmit`. |
| `npm run clean` | Remove `dist`. |

## Production

Build the frontend:

```bash
npm run build
```

Run the server with `NODE_ENV=production`:

```bash
NODE_ENV=production npm run start
```

In production mode, `server.ts` serves the generated `dist` directory and keeps the Socket.IO server on the same origin.

For split deployments, host the frontend separately and set `VITE_SOCKET_URL` to the backend Socket.IO origin.

## Project Structure

```text
.
├── server.ts                  # Express, Vite middleware, and Socket.IO state
├── src/App.tsx                # Main application shell and socket event wiring
├── src/components/Calibration.tsx
├── src/components/World.tsx   # Canvas renderer and shared particle simulation
├── src/lib/socket.ts          # Socket.IO client
├── src/lib/i18n.ts            # English and Chinese labels
└── src/types.ts               # Shared frontend types
```

## Troubleshooting

- If another device cannot connect, verify both devices are on the same network and use the host machine's LAN IP instead of `localhost`.
- If the page opens but screens do not link, check that the server process is running and that the browser can establish a WebSocket or polling connection.
- If arrangement feels wrong after resizing a browser window, reopen **Arrange Screens** or refresh the affected window so the server receives the latest dimensions.
- If a browser appears as the wrong device, clear site data for the app URL and reload.

