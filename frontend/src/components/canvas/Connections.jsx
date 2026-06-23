import React from "react";

// Draw curved bezier connections from Birth to each node.
// Receives nodes in world coordinates and renders SVG paths inside an SVG
// that lives in the transformed world layer.
export const Connections = ({ nodes }) => {
  const birth = nodes.find((n) => n.id === "birth");
  if (!birth) return null;

  const paths = nodes
    .filter((n) => n.id !== "birth")
    .map((n) => {
      // Curve outward to suggest organic life path
      const dx = n.x - birth.x;
      const dy = n.y - birth.y;
      const midX = birth.x + dx / 2;
      // Add gentle curve perpendicular to the line
      const curveOffset = Math.min(80, Math.abs(dx) * 0.15);
      const c1x = birth.x + dx * 0.3;
      const c1y = birth.y + dy * 0.1 + curveOffset * (n.side === "internal" ? -1 : 1);
      const c2x = midX;
      const c2y = n.y - dy * 0.2;
      return {
        id: n.id,
        d: `M ${birth.x} ${birth.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${n.x} ${n.y}`,
      };
    });

  return (
    <svg
      className="absolute top-0 left-0 pointer-events-none"
      style={{ width: 1, height: 1, overflow: "visible" }}
      data-testid="connections-svg"
    >
      {paths.map((p) => (
        <path
          key={p.id}
          d={p.d}
          stroke="#C9C0AE"
          strokeWidth="1.75"
          fill="none"
          strokeLinecap="round"
          opacity="0.9"
        />
      ))}
    </svg>
  );
};
