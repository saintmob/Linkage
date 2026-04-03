import React, { useEffect, useRef } from "react";
import { Particle } from "../types";
import socket from "../lib/socket";

interface WorldProps {
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
}

const PARTICLE_COUNT = 400;
const WORLD_SIZE = 5000;

// Deterministic random generator for consistent particles across devices
function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

const generateParticles = (count: number): Particle[] => {
  const rand = mulberry32(12345);
  const particles: Particle[] = [];
  const colors = ["#FF3F8E", "#04C2C9", "#2E5BFF", "#F3A712", "#8E44AD", "#00FF87", "#FF003C"];
  const types = ["circle", "ring", "square", "triangle"] as const;

  for (let i = 0; i < count; i++) {
    const layerRand = rand();
    let layer: "bg" | "mid" | "fg" = "mid";
    let size = 10;
    let speedMult = 1;

    if (layerRand < 0.2) {
      layer = "bg";
      size = rand() * 150 + 50; // 50 to 200
      speedMult = 0.15;
    } else if (layerRand < 0.8) {
      layer = "mid";
      size = rand() * 25 + 10; // 10 to 35
      speedMult = 1;
    } else {
      layer = "fg";
      size = rand() * 6 + 2; // 2 to 8
      speedMult = 3;
    }

    particles.push({
      id: `p-${i}`,
      x: rand() * WORLD_SIZE,
      y: rand() * WORLD_SIZE,
      vx: (rand() - 0.5) * 4 * speedMult,
      vy: (rand() - 0.5) * 4 * speedMult,
      size: size,
      color: colors[Math.floor(rand() * colors.length)],
      type: types[Math.floor(rand() * types.length)],
      rotation: rand() * Math.PI * 2,
      vRotation: (rand() - 0.5) * 0.05,
      layer,
    });
  }
  
  // Sort by layer so background renders first
  const layerOrder = { bg: 0, mid: 1, fg: 2 };
  return particles.sort((a, b) => layerOrder[a.layer] - layerOrder[b.layer]);
};

const World: React.FC<WorldProps> = ({ offsetX, offsetY, width, height }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>(generateParticles(PARTICLE_COUNT));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;

    const handleSpawn = (data: { x: number, y: number, vx: number, vy: number, color: string }) => {
      const time = Date.now();
      const speedMultiplier = 0.05;
      
      // We want the particle to be exactly at data.x, data.y right now.
      // The render formula is: globalX = (p.x + p.vx * time * speedMultiplier) % WORLD_SIZE
      // So we reverse it to find the base p.x:
      const baseX = data.x - data.vx * time * speedMultiplier;
      const baseY = data.y - data.vy * time * speedMultiplier;

      particlesRef.current.push({
        id: `shot-${Date.now()}-${Math.random()}`,
        x: baseX,
        y: baseY,
        vx: data.vx,
        vy: data.vy,
        size: 15, // Large bullet
        color: data.color,
        type: "circle",
        rotation: 0,
        vRotation: 0,
        layer: "fg",
        isShot: true,
        createdAt: Date.now()
      });
    };

    const handleReset = () => {
      particlesRef.current = particlesRef.current.filter(p => !p.isShot);
    };

    socket.on("spawn-particle", handleSpawn);
    socket.on("reset-world", handleReset);

    const render = () => {
      const time = Date.now();
      ctx.clearRect(0, 0, width, height);

      // Draw high-tech background grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
      ctx.lineWidth = 1;
      const gridSize = 100;
      
      const startX = -(offsetX % gridSize);
      const startY = -(offsetY % gridSize);

      ctx.beginPath();
      for (let x = startX; x < width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = startY; y < height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Draw crosshairs at grid intersections for a more technical look
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.beginPath();
      for (let x = startX; x < width; x += gridSize) {
        for (let y = startY; y < height; y += gridSize) {
          ctx.moveTo(x - 4, y);
          ctx.lineTo(x + 4, y);
          ctx.moveTo(x, y - 4);
          ctx.lineTo(x, y + 4);
        }
      }
      ctx.stroke();

      // Filter out dead shots
      particlesRef.current = particlesRef.current.filter(p => {
        if (!p.isShot) return true;
        if (time - (p.createdAt || time) > 20000) return false; // Remove after 20s
        return true;
      });

      // Update and draw particles
      particlesRef.current.forEach((p) => {
        // Move particle in global space
        const speedMultiplier = 0.05;
        let globalX = p.x + p.vx * time * speedMultiplier;
        let globalY = p.y + p.vy * time * speedMultiplier;
        
        let wrappedX = globalX;
        let wrappedY = globalY;

        if (!p.isShot) {
          globalX = globalX % WORLD_SIZE;
          globalY = globalY % WORLD_SIZE;
          wrappedX = globalX < 0 ? globalX + WORLD_SIZE : globalX;
          wrappedY = globalY < 0 ? globalY + WORLD_SIZE : globalY;
        }

        // Check if particle is visible on this screen
        const screenX = wrappedX - offsetX;
        const screenY = wrappedY - offsetY;

        // Add a buffer so large particles don't pop out abruptly
        const buffer = p.size * 2;

        if (
          screenX + buffer > 0 &&
          screenX - buffer < width &&
          screenY + buffer > 0 &&
          screenY - buffer < height
        ) {
          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.rotate(p.rotation + p.vRotation * time * 0.05);

          ctx.beginPath();
          if (p.type === "circle" || p.type === "ring") {
            ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          } else if (p.type === "square") {
            ctx.rect(-p.size, -p.size, p.size * 2, p.size * 2);
          } else if (p.type === "triangle") {
            ctx.moveTo(0, -p.size);
            ctx.lineTo(p.size, p.size);
            ctx.lineTo(-p.size, p.size);
            ctx.closePath();
          }

          if (p.layer === "bg") {
            ctx.globalAlpha = 0.1;
            ctx.shadowBlur = 60;
          } else if (p.layer === "mid") {
            ctx.globalAlpha = 0.8;
            ctx.shadowBlur = 20;
          } else {
            ctx.globalAlpha = 1;
            ctx.shadowBlur = 10;
          }
          
          ctx.shadowColor = p.color;

          if (p.type === "ring") {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(2, p.size * 0.15);
            ctx.stroke();
          } else {
            ctx.fillStyle = p.color;
            ctx.fill();
          }

          ctx.restore();
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animationFrameId);
      socket.off("spawn-particle", handleSpawn);
      socket.off("reset-world", handleReset);
    };
  }, [offsetX, offsetY, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute inset-0 bg-black"
    />
  );
};

export default World;
