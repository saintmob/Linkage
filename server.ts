import express from "express";
import { createServer as createViteServer } from "vite";
import { Server } from "socket.io";
import { createServer } from "http";
import path from "path";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  const PORT = process.env.PORT || 3000;

  // Store device positions
  const devices: Record<string, { x: number; y: number; width: number; height: number; id: string }> = {};

  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("register", (data: { id: string; width: number; height: number; x?: number; y?: number }) => {
      let x = data.x;
      let y = data.y;

      // Auto-arrange if coordinates are not provided
      if (x === undefined || y === undefined) {
        const existing = Object.values(devices);
        if (existing.length === 0) {
          x = 0;
          y = 0;
        } else {
          // Find the rightmost device
          const rightmost = existing.reduce((prev, current) => {
            return (current.x + current.width > prev.x + prev.width) ? current : prev;
          });
          // Place new device to the right of it
          x = rightmost.x + rightmost.width;
          // Center vertically relative to the rightmost device
          y = rightmost.y + (rightmost.height - data.height) / 2;
        }
      }

      devices[socket.id] = { ...data, x: x as number, y: y as number };
      io.emit("devices-update", Object.values(devices));
    });

    socket.on("update-position", (data: { x: number; y: number }) => {
      if (devices[socket.id]) {
        devices[socket.id].x = data.x;
        devices[socket.id].y = data.y;
        io.emit("devices-update", Object.values(devices));
      }
    });

    socket.on("disconnect", () => {
      delete devices[socket.id];
      io.emit("devices-update", Object.values(devices));
      console.log("User disconnected:", socket.id);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
