import React from "react";
import { getEmotionColor } from "@/lib/emotions";

export const MilestoneNode = ({ node, onPointerDown, onClick, isSelected }) => {
  const isBirth = node.type === "birth";
  const color = getEmotionColor(node.emotion);

  if (isBirth) {
    return (
      <div
        className="absolute select-none"
        style={{
          left: node.x,
          top: node.y,
          transform: "translate(-50%, -50%)",
        }}
        data-testid="milestone-node-birth"
        onPointerDown={onPointerDown}
        onClick={onClick}
      >
        <div
          className="birth-breath rounded-full px-9 py-4 border-4 border-[#F9F4E9] cursor-pointer flex items-center gap-3"
          style={{
            backgroundColor: "#D9A778",
            color: "#FFFDFB",
          }}
        >
          <span
            className="inline-block w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: "#FFFDFB", opacity: 0.85 }}
          />
          <span className="font-serif text-xl tracking-wide">Birth</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="absolute select-none group"
      style={{
        left: node.x,
        top: node.y,
        transform: "translate(-50%, -50%)",
      }}
      data-testid={`milestone-node-${node.id}`}
      onPointerDown={onPointerDown}
      onClick={onClick}
    >
      <div
        className={`rounded-full pl-3 pr-5 py-2.5 border bg-[#FFFDFB] flex items-center gap-3 cursor-grab active:cursor-grabbing transition-all duration-300 max-w-[280px] ${
          isSelected
            ? "shadow-[0_10px_30px_rgba(109,91,63,0.18)] -translate-y-0.5 border-[#D9A778]"
            : "shadow-[0_2px_10px_rgba(109,91,63,0.07)] hover:-translate-y-0.5 hover:shadow-[0_8px_22px_rgba(109,91,63,0.12)] border-[#E5E0D8]"
        }`}
      >
        <span
          className="inline-block w-3 h-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: color }}
        />
        <div className="flex flex-col items-start min-w-0">
          <span className="font-sans text-sm font-medium text-[#4A4B4D] truncate">
            {node.title || "Untitled moment"}
          </span>
          {node.date && (
            <span className="font-sans text-[11px] text-[#9A9B9D] tracking-wide">
              {node.date}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
