import React from "react";
import { motion } from "motion/react";
import { Device } from "../types";
import { cn } from "../lib/utils";
import { translations, getLang } from "../lib/i18n";

interface CalibrationProps {
  currentDeviceId: string;
  devices: Device[];
  onSwap: (direction: "left" | "right") => void;
  onClose: () => void;
}

const Calibration: React.FC<CalibrationProps> = ({
  currentDeviceId,
  devices,
  onSwap,
  onClose,
}) => {
  const t = translations[getLang()];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-3xl w-full shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">{t.calibrate}</h2>
            <p className="text-zinc-400 text-sm">{t.arrangeHint}</p>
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

        <div className="bg-black rounded-xl border border-zinc-800 overflow-x-auto p-8 mb-6 flex items-center justify-center gap-4 min-h-[250px]">
          {devices.map((device, index) => (
            <div key={device.id} className="flex flex-col items-center gap-4 shrink-0">
              <motion.div 
                layout
                className={cn(
                  "w-24 h-40 border-2 rounded-xl flex items-center justify-center text-xs font-bold tracking-wider shadow-lg",
                  device.id === currentDeviceId 
                    ? "border-blue-500 bg-blue-500/20 text-blue-400" 
                    : "border-zinc-700 bg-zinc-800/50 text-zinc-500"
                )}
              >
                {device.id === currentDeviceId ? t.you : t.device}
              </motion.div>
              
              {device.id === currentDeviceId ? (
                <div className="flex gap-2">
                  <button 
                    onClick={() => onSwap("left")} 
                    disabled={index === 0}
                    className="p-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 disabled:opacity-30 disabled:hover:bg-zinc-800 transition-colors"
                  >
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <button 
                    onClick={() => onSwap("right")} 
                    disabled={index === devices.length - 1}
                    className="p-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 disabled:opacity-30 disabled:hover:bg-zinc-800 transition-colors"
                  >
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </button>
                </div>
              ) : (
                <div className="h-9" /> // Placeholder to keep alignment
              )}
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-900/20"
        >
          {t.done}
        </button>
      </div>
    </motion.div>
  );
};

export default Calibration;
