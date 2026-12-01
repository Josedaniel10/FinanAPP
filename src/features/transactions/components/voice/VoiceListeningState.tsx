import React from 'react';
import { Square, X } from 'lucide-react';

interface VoiceListeningStateProps {
  audioLevel: number;
  transcript: string;
  recordingSeconds: number;
  onStop: () => void;
  onCancel: () => void;
}

export const VoiceListeningState: React.FC<VoiceListeningStateProps> = ({
  audioLevel,
  transcript,
  recordingSeconds,
  onStop,
  onCancel,
}) => {
  // Generate 7 reactive audio waveform bars based on audioLevel
  const barHeights = [
    Math.max(10, Math.min(36, 10 + audioLevel * 40)),
    Math.max(14, Math.min(48, 14 + audioLevel * 55)),
    Math.max(18, Math.min(58, 18 + audioLevel * 70)),
    Math.max(24, Math.min(68, 24 + audioLevel * 85)),
    Math.max(18, Math.min(58, 18 + audioLevel * 70)),
    Math.max(14, Math.min(48, 14 + audioLevel * 55)),
    Math.max(10, Math.min(36, 10 + audioLevel * 40)),
  ];

  return (
    <div className="flex flex-col items-center text-center px-4 py-2 select-none">
      {/* Listening Indicator */}
      <div className="flex items-center gap-1.5 mb-1">
        <span className="w-2 h-2 rounded-full bg-[#A3F732] animate-ping" />
        <span className="text-[11px] font-bold text-[#3F6212] uppercase tracking-wider">
          Escuchando {recordingSeconds > 0 ? `(${recordingSeconds}s)` : '...'}
        </span>
      </div>

      <h2 className="text-sm font-bold text-[#11181C]">
        Te estamos escuchando
      </h2>

      {/* Pulsing Mic with Animated Waves */}
      <div className="relative my-3.5 flex items-center justify-center">
        {/* Outer expanding pulse ring */}
        <div
          className="absolute rounded-full transition-all duration-150 pointer-events-none bg-[#ECFCCB]"
          style={{
            width: `${76 + audioLevel * 45}px`,
            height: `${76 + audioLevel * 45}px`,
            opacity: 0.4 + audioLevel * 0.4,
          }}
        />

        {/* Second ring */}
        <div
          className="absolute rounded-full transition-all duration-100 pointer-events-none bg-[#A3F732]/40"
          style={{
            width: `${66 + audioLevel * 20}px`,
            height: `${66 + audioLevel * 20}px`,
          }}
        />

        {/* Central stop button */}
        <button
          type="button"
          onClick={onStop}
          aria-label="Detener y procesar audio"
          className="relative w-16 h-16 rounded-full flex items-center justify-center cursor-pointer shadow-lg shadow-[#11181C]/20 active:scale-95 transition-transform z-10 bg-[#11181C] hover:bg-[#1E2930] text-[#A3F732]"
        >
          <Square className="w-5 h-5 fill-[#A3F732]" />
        </button>
      </div>

      {/* Reactive Audio Waveform Bars */}
      <div className="flex items-center justify-center gap-1.5 h-9 mb-2.5">
        {barHeights.map((h, i) => (
          <div
            key={i}
            className="w-1.5 rounded-full transition-all duration-75 bg-[#84CC16]"
            style={{
              height: `${h}px`,
              opacity: 0.4 + (audioLevel > 0.05 ? 0.6 : 0.2),
            }}
          />
        ))}
      </div>

      {/* Live Transcript */}
      <div className="w-full h-13 overflow-hidden px-3.5 py-2 rounded-xl bg-[#F6F8F7] border border-[#EAEDEB] text-left mb-3 flex items-center">
        {transcript ? (
          <p className="text-xs sm:text-sm font-semibold text-[#11181C] leading-snug line-clamp-2">
            "{transcript}"
          </p>
        ) : (
          <p className="text-xs text-[#9BA1A6] italic">
            Esperando tu voz... Di: "Gasté 15000 en transporte"
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="w-full flex items-center gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 min-h-[44px] px-3 py-2 rounded-full border border-[#EAEDEB] hover:bg-[#F6F8F7] text-xs font-semibold text-[#11181C] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
          <span>Cancelar</span>
        </button>

        <button
          type="button"
          onClick={onStop}
          className="flex-1 min-h-[44px] px-3 py-2 rounded-full text-xs font-bold text-[#0F1705] flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all bg-[#A3F732] hover:bg-[#92E81E]"
        >
          <Square className="w-3.5 h-3.5 fill-[#0F1705]" />
          <span>Finalizar</span>
        </button>
      </div>
    </div>
  );
};
