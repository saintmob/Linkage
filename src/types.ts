export interface Device {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  type: "circle" | "ring" | "square" | "triangle";
  rotation: number;
  vRotation: number;
  layer: "bg" | "mid" | "fg";
  isShot?: boolean;
  createdAt?: number;
}
