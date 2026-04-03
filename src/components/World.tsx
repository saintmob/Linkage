import React, { useEffect, useRef } from "react";
import { Particle } from "../types";

interface WorldProps {
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
}

const PARTICLE_COUNT = 200;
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
  const colors = ["#FF3F8E", "#04C2C9", "#2E5BFF", "#F3A712", "#8E44AD"];

  for (let i = 0; i < count; i++) {
    particles.push({
      id: `p-${i}`,
      x: rand() * WORLD_SIZE,
      y: rand() * WORLD_SIZE,
      vx: (rand() - 0.5) * 2,
      vy: (rand() - 0.5) * 2,
      size: rand() * 10 + 5,
      color: colors[Math.floor(rand() * colors.length)],
    });
  }
  return particles;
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

    const render = () => {
      const time = Date.now();
      ctx.clearRect(0, 0, width, height);

      // Draw background grid for spatial reference
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 1;
      const gridSize = 100;
      
      const startX = -(offsetX % gridSize);
      const startY = -(offsetY % gridSize);

      for (let x = startX; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = startY; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Update and draw particles
      particlesRef.current.forEach((p) => {
        // Move particle in global space
        // We use absolute time to ensure all devices are synced
        const speedMultiplier = 0.05;
        const globalX = (p.x + p.vx * time * speedMultiplier) % WORLD_SIZE;
        const globalY = (p.y + p.vy * time * speedMultiplier) % WORLD_SIZE;
        
        // Handle negative modulo
        const wrappedX = globalX < 0 ? globalX + WORLD_SIZE : globalX;
        const wrappedY = globalY < 0 ? globalY + WORLD_SIZE : globalY;

        // Check if particle is visible on this screen
        const screenX = wrappedX - offsetX;
        const screenY = wrappedY - offsetY;

        if (
          screenX + p.size > 0 &&
          screenX - p.size < width &&
          screenY + p.size > 0 &&
          screenY - p.size < height
        ) {
          ctx.beginPath();
          ctx.arc(screenX, screenY, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 15;
          ctx.shadowColor = p.color;
          ctx.fill();
          ctx.closePath();
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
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
