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
  const [arrangementDirection, setArrangementDirection] = useState<"horizontal" | "vertical">("horizontal");
  const [isCalibrating, setIsCalibrating] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [toast, setToast] = useState<string | null>(null);
  const prevDeviceCount = useRef(0);
  const audioContextRef = useRef<AudioContext | null>(null);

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

    socket.on("direction-update", (dir: "horizontal" | "vertical") => {
      setArrangementDirection(dir);
    });

    registerDevice();

    return () => {
      socket.off("devices-update");
      socket.off("direction-update");
    };
  }, [deviceId, registerDevice, t.newDevice]);

  const handleSwap = (direction: "prev" | "next") => {
    socket.emit("swap-order", direction);
  };

  const handleReset = () => {
    socket.emit("reset");
  };

  const playBeep = useCallback(() => {
    const AudioContextCtor = window.AudioContext || (
      window as unknown as { webkitAudioContext?: typeof AudioContext }
    ).webkitAudioContext;

    if (!AudioContextCtor) return;

    const audioContext = audioContextRef.current ?? new AudioContextCtor();
    audioContextRef.current = audioContext;

    if (audioContext.state === "suspended") {
      void audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, now);
    oscillator.frequency.exponentialRampToValueAtTime(660, now + 0.08);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.11);
  }, []);

  const handleScreenClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const centerX = windowSize.width / 2;
    const centerY = windowSize.height / 2;

    const dx = clickX - centerX;
    const dy = clickY - centerY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist === 0) return;

    const speed = 30;
    const vx = (dx / dist) * speed;
    const vy = (dy / dist) * speed;

    const globalX = position.x + centerX;
    const globalY = position.y + centerY;

    const colors = ["#FFF", "#00FF87", "#04C2C9", "#FF3F8E"];
    const color = colors[Math.floor(Math.random() * colors.length)];

    socket.emit("shoot", { x: globalX, y: globalY, vx, vy, color });
  };

  return (
    <div 
      className="relative w-full h-screen overflow-hidden bg-black text-white font-sans cursor-crosshair"
      onPointerDownCapture={playBeep}
      onClick={handleScreenClick}
    >
      <World
        offsetX={position.x}
        offsetY={position.y}
        width={windowSize.width}
        height={windowSize.height}
      />

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-4 md:p-8">
        <div className="flex flex-col md:flex-row justify-between items-start gap-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black/40 backdrop-blur-md border border-white/10 p-3 md:p-4 rounded-xl flex-shrink-0"
          >
            <h1 className="text-base md:text-xl font-bold tracking-tighter uppercase">{t.title}</h1>
            <p className="text-[10px] md:text-xs text-white/50 font-mono">{t.deviceId}: {deviceId.slice(0, 8)}</p>
          </motion.div>

          <div className="flex gap-2 pointer-events-auto self-end md:self-start">
            <button
              onClick={(e) => { e.stopPropagation(); setShowResetConfirm(true); }}
              className="bg-red-500/20 text-red-400 border border-red-500/50 px-3 py-2 md:px-6 md:py-3 rounded-full font-bold text-xs md:text-sm hover:bg-red-500/40 transition-all shadow-xl active:scale-95"
            >
              {t.reset}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setIsCalibrating(true); }}
              className="bg-white text-black px-3 py-2 md:px-6 md:py-3 rounded-full font-bold text-xs md:text-sm hover:bg-zinc-200 transition-all shadow-xl active:scale-95"
            >
              {t.calibrate}
            </button>
          </div>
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
            direction={arrangementDirection}
            onSwap={handleSwap}
            onToggleDirection={() => socket.emit("toggle-direction")}
            onClose={() => setIsCalibrating(false)}
          />
        )}
      </AnimatePresence>

      {devices.length === 1 && !isCalibrating && (
        <div className="absolute bottom-16 md:bottom-24 left-1/2 -translate-x-1/2 pointer-events-none w-full px-4">
          <p className="text-yellow-400 font-mono text-xs md:text-base tracking-[0.2em] md:tracking-[0.3em] font-bold animate-pulse drop-shadow-[0_0_8px_rgba(250,204,21,0.8)] text-center">
            &gt; {t.openOther} &lt;
          </p>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      <AnimatePresence>
        {showResetConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 pointer-events-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl text-center"
            >
              <h3 className="text-xl font-bold text-white mb-2">{t.resetConfirmTitle}</h3>
              <p className="text-zinc-400 text-sm mb-6">{t.resetConfirmDesc}</p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={(e) => { e.stopPropagation(); setShowResetConfirm(false); }}
                  className="px-6 py-2 rounded-full font-bold text-sm bg-zinc-800 text-white hover:bg-zinc-700 transition-colors"
                >
                  {t.cancel}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleReset();
                    setShowResetConfirm(false);
                  }}
                  className="px-6 py-2 rounded-full font-bold text-sm bg-red-600 text-white hover:bg-red-500 transition-colors shadow-[0_0_15px_rgba(220,38,38,0.5)]"
                >
                  {t.confirm}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
