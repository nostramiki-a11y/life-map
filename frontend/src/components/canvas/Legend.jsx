import React from "react";
import { EMOTIONS } from "@/lib/emotions";

export const Legend = () => {
  return (
    <div
      className="fixed bottom-6 left-6 z-30 bg-[#FFFDFB]/90 backdrop-blur-sm border border-[#E5E0D8] rounded-2xl px-5 py-4 shadow-[0_4px_18px_rgba(109,91,63,0.07)] max-w-[230px]"
      data-testid="emotion-legend"
    >
      <p className="font-serif text-base text-[#4A4B4D] mb-3 italic">
        Emotion palette
      </p>
      <ul className="flex flex-col gap-2">
        {EMOTIONS.map((e) => (
          <li key={e.id} className="flex items-center gap-2.5 text-xs text-[#7D7E80]" data-testid={`legend-item-${e.id}`}>
            <span
              className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: e.color }}
            />
            <span className="font-medium text-[#4A4B4D]">{e.label}</span>
            <span className="text-[#A8A9AB]">— {e.description}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
