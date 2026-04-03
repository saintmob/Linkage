import React from "react";
import { motion } from "motion/react";
import { Device } from "../types";
import { cn } from "../lib/utils";
import { translations, getLang } from "../lib/i18n";

interface CalibrationProps {
  currentDeviceId: string;
  devices: Device[];
  direction: "horizontal" | "vertical";
  onSwap: (direction: "prev" | "next") => void;
  onToggleDirection: () => void;
  onClose: () => void;
}

const Calibration: React.FC<CalibrationProps> = ({
  currentDeviceId,
  devices,
  direction,
  onSwap,
  onToggleDirection,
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
          <div className="flex items-center gap-4">
            <button
              onClick={onToggleDirection}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm font-medium text-white transition-colors border border-zinc-700"
            >
              {direction === "horizontal" ? (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                  {t.horizontal}
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 4v16M15 4v16" /></svg>
                  {t.vertical}
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-zinc-800 rounded-full transition-colors"
            >
              <svg className="w-6 h-6 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className={cn(
          "bg-black rounded-xl border border-zinc-800 overflow-auto p-8 mb-6 flex items-center justify-center gap-4 min-h-[250px]",
          direction === "vertical" ? "flex-col" : "flex-row overflow-x-auto"
        )}>
          {devices.map((device, index) => (
            <div key={device.id} className={cn(
              "flex items-center gap-4 shrink-0",
              direction === "vertical" ? "flex-row" : "flex-col"
            )}>
              {direction === "vertical" && device.id === currentDeviceId && (
                <div className="flex flex-col gap-2">
                  <button 
                    onClick={() => onSwap("prev")} 
                    disabled={index === 0}
                    className="p-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 disabled:opacity-30 disabled:hover:bg-zinc-800 transition-colors"
                  >
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
                  </button>
                  <button 
                    onClick={() => onSwap("next")} 
                    disabled={index === devices.length - 1}
                    className="p-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 disabled:opacity-30 disabled:hover:bg-zinc-800 transition-colors"
                  >
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </button>
                </div>
              )}
              {direction === "vertical" && device.id !== currentDeviceId && (
                <div className="w-9" /> // Placeholder
              )}

              <motion.div 
                layout
                className={cn(
                  "border-2 rounded-xl flex items-center justify-center text-xs font-bold tracking-wider shadow-lg",
                  direction === "vertical" ? "w-40 h-24" : "w-24 h-40",
                  device.id === currentDeviceId 
                    ? "border-blue-500 bg-blue-500/20 text-blue-400" 
                    : "border-zinc-700 bg-zinc-800/50 text-zinc-500"
                )}
              >
                {device.id === currentDeviceId ? t.you : t.device}
              </motion.div>
              
              {direction === "horizontal" && device.id === currentDeviceId && (
                <div className="flex gap-2">
                  <button 
                    onClick={() => onSwap("prev")} 
                    disabled={index === 0}
                    className="p-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 disabled:opacity-30 disabled:hover:bg-zinc-800 transition-colors"
                  >
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <button 
                    onClick={() => onSwap("next")} 
                    disabled={index === devices.length - 1}
                    className="p-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 disabled:opacity-30 disabled:hover:bg-zinc-800 transition-colors"
                  >
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </button>
                </div>
              )}
              {direction === "horizontal" && device.id !== currentDeviceId && (
                <div className="h-9" /> // Placeholder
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
