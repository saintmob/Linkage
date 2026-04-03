import { io } from "socket.io-client";

// Use the environment variable if provided (for split deployments like Vercel Frontend + Render Backend)
// Otherwise, default to the current host (works for local dev and unified deployments)
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || undefined;

const socket = io(SOCKET_URL, {
  transports: ["websocket", "polling"],
});

export default socket;
