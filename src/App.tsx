import React, { useState, useEffect, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";
import socket from "./lib/socket";
import World from "./components/World";
import Calibration from "./components/Calibration";
import { Device } from "./types";
import { motion, AnimatePresence } from "motion/react";

const App: React.FC = () => {
  const [deviceId] = useState(() => {
    const savedId = localStorage.getItem("spatial-device-id");
    if (savedId) return savedId;
    const newId = uuidv4();
    localStorage.setItem("spatial-device-id", newId);
    return newId;
  });

  const [devices, setDevices] = useState<Device[]>([]);
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const currentDevice = devices.find((d) => d.id === deviceId);

  const registerDevice = useCallback((x?: number, y?: number) => {
    socket.emit("register", {
      id: deviceId,
      x,
      y,
      width: window.innerWidth,
      height: window.innerHeight,
    });
  }, [deviceId]);

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
      if (currentDevice) {
        registerDevice(currentDevice.x, currentDevice.y);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [currentDevice, registerDevice]);

  useEffect(() => {
    socket.on("devices-update", (updatedDevices: Device[]) => {
      setDevices(updatedDevices);
      const me = updatedDevices.find((d) => d.id === deviceId);
      if (me) {
        setPosition({ x: me.x, y: me.y });
      }
    });

    // Initial registration without coordinates to trigger auto-arrange
    registerDevice();

    return () => {
      socket.off("devices-update");
    };
  }, [deviceId, registerDevice]);

  const updatePosition = (x: number, y: number) => {
    socket.emit("update-position", { x, y });
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white font-sans">
      {/* The World Canvas */}
      <World
        offsetX={position.x}
        offsetY={position.y}
        width={windowSize.width}
        height={windowSize.height}
      />

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8">
        <div className="flex justify-between items-start">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-xl"
          >
            <h1 className="text-xl font-bold tracking-tighter uppercase">Spatial Linkage</h1>
            <p className="text-xs text-white/50 font-mono">Device ID: {deviceId.slice(0, 8)}</p>
          </motion.div>

          <button
            onClick={() => setIsCalibrating(true)}
            className="pointer-events-auto bg-white text-black px-6 py-3 rounded-full font-bold text-sm hover:bg-zinc-200 transition-all shadow-xl active:scale-95"
          >
            Calibrate
          </button>
        </div>

        <div className="flex justify-between items-end">
          <div className="bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-xl text-xs font-mono">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>{devices.length} Devices Linked</span>
            </div>
            <div className="text-white/40">
              Global X: {Math.round(position.x)}<br />
              Global Y: {Math.round(position.y)}
            </div>
          </div>

          <div className="text-right text-white/20 text-[10px] uppercase tracking-widest">
            Experimental Multi-Device Interactive Experience
          </div>
        </div>
      </div>

      {/* Calibration Modal */}
      <AnimatePresence>
        {isCalibrating && (
          <Calibration
            currentDeviceId={deviceId}
            devices={devices}
            onUpdatePosition={updatePosition}
            onClose={() => setIsCalibrating(false)}
          />
        )}
      </AnimatePresence>

      {/* Hint for new users */}
      {devices.length === 1 && !isCalibrating && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-blue-600 px-6 py-3 rounded-full text-sm font-bold shadow-2xl"
        >
          Open this URL on another device to link them!
        </motion.div>
      )}
    </div>
  );
};

export default App;
