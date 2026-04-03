import React, { useState, useEffect, useCallback, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import socket from "./lib/socket";
import World from "./components/World";
import Calibration from "./components/Calibration";
import { Device } from "./types";
import { motion, AnimatePresence } from "motion/react";
import { translations, getLang } from "./lib/i18n";

const App: React.FC = () => {
  const t = translations[getLang()];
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
  const [toast, setToast] = useState<string | null>(null);
  const prevDeviceCount = useRef(0);

  const registerDevice = useCallback(() => {
    socket.emit("register", {
      id: deviceId,
      width: window.innerWidth,
      height: window.innerHeight,
    });
  }, [deviceId]);

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
      registerDevice();
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [registerDevice]);

  useEffect(() => {
    socket.on("devices-update", (updatedDevices: Device[]) => {
      setDevices(updatedDevices);
      const me = updatedDevices.find((d) => d.id === deviceId);
      if (me) {
        setPosition({ x: me.x, y: me.y });
      }

      // Check for new devices
      if (prevDeviceCount.current > 0 && updatedDevices.length > prevDeviceCount.current) {
        setToast(t.newDevice);
        setTimeout(() => setToast(null), 3000);
      }
      prevDeviceCount.current = updatedDevices.length;
    });

    registerDevice();

    return () => {
      socket.off("devices-update");
    };
  }, [deviceId, registerDevice, t.newDevice]);

  const handleSwap = (direction: "left" | "right") => {
    socket.emit("swap-order", direction);
  };

  const handleShoot = (direction: "left" | "right") => {
    const speed = 30; // Fast bullet
    const vx = direction === "right" ? speed : -speed;
    const x = direction === "right" ? position.x + windowSize.width : position.x;
    const y = position.y + windowSize.height / 2;
    
    // Random bright color for the bullet
    const colors = ["#FFF", "#00FF87", "#04C2C9", "#FF3F8E"];
    const color = colors[Math.floor(Math.random() * colors.length)];

    socket.emit("shoot", { x, y, vx, vy: 0, color });
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white font-sans">
      <World
        offsetX={position.x}
        offsetY={position.y}
        width={windowSize.width}
        height={windowSize.height}
      />

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 md:p-8">
        <div className="flex justify-between items-start">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-xl"
          >
            <h1 className="text-lg md:text-xl font-bold tracking-tighter uppercase">{t.title}</h1>
            <p className="text-xs text-white/50 font-mono">{t.deviceId}: {deviceId.slice(0, 8)}</p>
          </motion.div>

          <button
            onClick={() => setIsCalibrating(true)}
            className="pointer-events-auto bg-white text-black px-4 py-2 md:px-6 md:py-3 rounded-full font-bold text-xs md:text-sm hover:bg-zinc-200 transition-all shadow-xl active:scale-95"
          >
            {t.calibrate}
          </button>
        </div>

        {/* Shoot Buttons */}
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-auto">
          <button 
            onClick={() => handleShoot("left")}
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white p-3 md:p-4 rounded-full transition-all active:scale-90 shadow-[0_0_15px_rgba(255,255,255,0.2)]"
            title={t.shootLeft}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
        </div>

        <div className="absolute inset-y-0 right-4 flex items-center pointer-events-auto">
          <button 
            onClick={() => handleShoot("right")}
            className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white p-3 md:p-4 rounded-full transition-all active:scale-90 shadow-[0_0_15px_rgba(255,255,255,0.2)]"
            title={t.shootRight}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
          </button>
        </div>

        <div className="flex justify-between items-end">
          <div className="bg-black/40 backdrop-blur-md border border-white/10 p-3 md:p-4 rounded-xl text-xs font-mono">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>{getLang() === 'zh' ? `${devices.length} ${t.devicesLinked}` : `${devices.length} ${t.devicesLinked}`}</span>
            </div>
            <div className="text-white/40">
              Global X: {Math.round(position.x)}<br />
              Global Y: {Math.round(position.y)}
            </div>
          </div>

          <div className="text-right text-white/20 text-[8px] md:text-[10px] uppercase tracking-widest max-w-[150px] md:max-w-none">
            {t.experimental}
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -50, x: "-50%" }}
            className="absolute top-8 left-1/2 bg-green-500 text-white px-6 py-3 rounded-full font-bold shadow-2xl shadow-green-500/20 z-50 pointer-events-none"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCalibrating && (
          <Calibration
            currentDeviceId={deviceId}
            devices={devices}
            onSwap={handleSwap}
            onClose={() => setIsCalibrating(false)}
          />
        )}
      </AnimatePresence>

      {devices.length === 1 && !isCalibrating && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-blue-600 px-6 py-3 rounded-full text-sm font-bold shadow-2xl whitespace-nowrap pointer-events-none"
        >
          {t.openOther}
        </motion.div>
      )}
    </div>
  );
};

export default App;
