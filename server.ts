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

  const devices: Record<string, { x: number; y: number; width: number; height: number; id: string }> = {};
  let deviceOrder: string[] = [];

  let arrangementDirection: "horizontal" | "vertical" = "horizontal";

  const recalculatePositions = () => {
    let currentX = 0;
    let currentY = 0;

    if (arrangementDirection === "horizontal") {
      const maxHeight = Math.max(...deviceOrder.map(id => devices[id]?.height || 0), 0);
      deviceOrder.forEach(id => {
        if (devices[id]) {
          devices[id].x = currentX;
          devices[id].y = (maxHeight - devices[id].height) / 2;
          currentX += devices[id].width;
        }
      });
    } else {
      const maxWidth = Math.max(...deviceOrder.map(id => devices[id]?.width || 0), 0);
      deviceOrder.forEach(id => {
        if (devices[id]) {
          devices[id].x = (maxWidth - devices[id].width) / 2;
          devices[id].y = currentY;
          currentY += devices[id].height;
        }
      });
    }
  };

  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("register", (data: { id: string; width: number; height: number }) => {
      devices[socket.id] = { ...data, x: 0, y: 0 };
      if (!deviceOrder.includes(socket.id)) {
        deviceOrder.push(socket.id);
      }
      recalculatePositions();
      io.emit("devices-update", deviceOrder.map(id => devices[id]));
      io.emit("direction-update", arrangementDirection);
    });

    socket.on("swap-order", (direction: "prev" | "next") => {
      const idx = deviceOrder.indexOf(socket.id);
      if (direction === "prev" && idx > 0) {
        [deviceOrder[idx - 1], deviceOrder[idx]] = [deviceOrder[idx], deviceOrder[idx - 1]];
      } else if (direction === "next" && idx < deviceOrder.length - 1) {
        [deviceOrder[idx], deviceOrder[idx + 1]] = [deviceOrder[idx + 1], deviceOrder[idx]];
      }
      recalculatePositions();
      io.emit("devices-update", deviceOrder.map(id => devices[id]));
    });

    socket.on("toggle-direction", () => {
      arrangementDirection = arrangementDirection === "horizontal" ? "vertical" : "horizontal";
      recalculatePositions();
      io.emit("devices-update", deviceOrder.map(id => devices[id]));
      io.emit("direction-update", arrangementDirection);
    });

    socket.on("shoot", (data) => {
      io.emit("spawn-particle", data);
    });

    socket.on("reset", () => {
      deviceOrder = Object.keys(devices);
      recalculatePositions();
      io.emit("devices-update", deviceOrder.map(id => devices[id]));
    });

    socket.on("disconnect", () => {
      delete devices[socket.id];
      deviceOrder = deviceOrder.filter(id => id !== socket.id);
      recalculatePositions();
      io.emit("devices-update", deviceOrder.map(id => devices[id]));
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
