import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Device } from "../types";
import { cn } from "../lib/utils";

interface CalibrationProps {
  currentDeviceId: string;
  devices: Device[];
  onUpdatePosition: (x: number, y: number) => void;
  onClose: () => void;
}

const Calibration: React.FC<CalibrationProps> = ({
  currentDeviceId,
  devices,
  onUpdatePosition,
  onClose,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const currentDevice = devices.find((d) => d.id === currentDeviceId);

  if (!currentDevice) return null;

  const SCALE = 0.1; // Scale down the world for the calibration UI
  const WORLD_PREVIEW_SIZE = 500; // 5000 * 0.1

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-2xl w-full shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Spatial Calibration</h2>
            <p className="text-zinc-400 text-sm">Drag your device to its relative position</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-zinc-800 rounded-full transition-colors"
          >
            <svg className="w-6 h-6 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div 
          className="relative bg-black rounded-xl border border-zinc-800 overflow-hidden mb-6"
          style={{ width: WORLD_PREVIEW_SIZE, height: WORLD_PREVIEW_SIZE, margin: '0 auto' }}
        >
          {/* Grid Background */}
          <div className="absolute inset-0 opacity-20" 
            style={{ 
              backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1px)', 
              backgroundSize: '20px 20px' 
            }} 
          />

          {/* Other Devices */}
          {devices.map((device) => (
            <motion.div
              key={device.id}
              className={cn(
                "absolute border-2 rounded-md flex items-center justify-center text-[10px] font-mono",
                device.id === currentDeviceId 
                  ? "border-blue-500 bg-blue-500/20 text-blue-400 z-10 cursor-move" 
                  : "border-zinc-700 bg-zinc-800/50 text-zinc-500"
              )}
              style={{
                left: device.x * SCALE,
                top: device.y * SCALE,
                width: device.width * SCALE,
                height: device.height * SCALE,
              }}
              drag={device.id === currentDeviceId}
              dragMomentum={false}
              onDragStart={() => setIsDragging(true)}
              onDragEnd={(_, info) => {
                setIsDragging(false);
                const newX = currentDevice.x + info.offset.x / SCALE;
                const newY = currentDevice.y + info.offset.y / SCALE;
                onUpdatePosition(newX, newY);
              }}
            >
              {device.id === currentDeviceId ? "YOU" : "DEVICE"}
            </motion.div>
          ))}
        </div>

        <div className="flex justify-between items-center text-zinc-500 text-xs font-mono">
          <div>X: {Math.round(currentDevice.x)}</div>
          <div>Y: {Math.round(currentDevice.y)}</div>
          <div>Devices Connected: {devices.length}</div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-900/20"
        >
          Done
        </button>
      </div>
    </motion.div>
  );
};

export default Calibration;
