import React, { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { v4 as uuid } from "uuid";
import { MilestoneNode } from "@/components/canvas/MilestoneNode";
import { Connections } from "@/components/canvas/Connections";
import { CanvasToolbar } from "@/components/canvas/CanvasToolbar";
import { MilestoneEditor } from "@/components/canvas/MilestoneEditor";
import { Legend } from "@/components/canvas/Legend";
import { WelcomeDialog } from "@/components/canvas/WelcomeDialog";
import {
  loadState,
  saveState,
  exportStateAsJSON,
  importStateFromJSON,
} from "@/lib/storage";
import { ZoomIn, ZoomOut } from "lucide-react";

const MIN_ZOOM = 0.35;
const MAX_ZOOM = 2.2;

// Find an empty slot for a new node on a given side
const findFreeSlot = (nodes, side) => {
  const sign = side === "internal" ? -1 : 1;
  const existing = nodes.filter((n) => n.side === side);
  const i = existing.length;
  const ring = Math.floor(i / 5);
  // Fan from -55deg to +55deg relative to the horizontal axis on the chosen side.
  const slotsPerRing = 5;
  const angleSpread = (110 * Math.PI) / 180; // 110deg
  const startAngle = -angleSpread / 2;
  const angle = startAngle + (i % slotsPerRing) * (angleSpread / (slotsPerRing - 1));
  const radius = 280 + ring * 200;
  const x = sign * Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  return { x, y };
};

const LifeMap = () => {
  const [state, setState] = useState(() => loadState());
  const [selectedId, setSelectedId] = useState(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const canvasRef = useRef(null);
  const worldRef = useRef(null);

  const panRef = useRef({ panning: false, startX: 0, startY: 0, vx: 0, vy: 0 });
  const dragRef = useRef({
    dragging: false,
    nodeId: null,
    startX: 0,
    startY: 0,
    nodeStartX: 0,
    nodeStartY: 0,
    moved: false,
  });

  // First-launch welcome
  useEffect(() => {
    if (state.meta?.firstLaunch) {
      setShowWelcome(true);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Persist state
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Center canvas on mount
  useEffect(() => {
    const center = () => {
      const el = canvasRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setState((s) => {
        // Only auto-center if viewport is default
        if (s.viewport.x === 0 && s.viewport.y === 0 && s.viewport.zoom === 1) {
          return {
            ...s,
            viewport: { x: rect.width / 2, y: rect.height / 2, zoom: 1 },
          };
        }
        return s;
      });
    };
    center();
    window.addEventListener("resize", center);
    return () => window.removeEventListener("resize", center);
  }, []);

  const screenToWorld = useCallback(
    (sx, sy) => {
      const { x, y, zoom } = state.viewport;
      return { x: (sx - x) / zoom, y: (sy - y) / zoom };
    },
    [state.viewport]
  );

  // ---------- Panning ----------
  const onCanvasPointerDown = (e) => {
    // Only pan on background — node onPointerDown stops propagation
    if (e.button !== 0) return;
    panRef.current = {
      panning: true,
      startX: e.clientX,
      startY: e.clientY,
      vx: state.viewport.x,
      vy: state.viewport.y,
    };
    canvasRef.current?.classList.add("is-panning");
  };

  const onCanvasPointerMove = (e) => {
    if (panRef.current.panning) {
      const dx = e.clientX - panRef.current.startX;
      const dy = e.clientY - panRef.current.startY;
      setState((s) => ({
        ...s,
        viewport: { ...s.viewport, x: panRef.current.vx + dx, y: panRef.current.vy + dy },
      }));
      return;
    }
    if (dragRef.current.dragging) {
      const dx = (e.clientX - dragRef.current.startX) / state.viewport.zoom;
      const dy = (e.clientY - dragRef.current.startY) / state.viewport.zoom;
      if (Math.abs(dx) + Math.abs(dy) > 2) dragRef.current.moved = true;
      const newX = dragRef.current.nodeStartX + dx;
      const newY = dragRef.current.nodeStartY + dy;
      setState((s) => ({
        ...s,
        nodes: s.nodes.map((n) =>
          n.id === dragRef.current.nodeId
            ? {
                ...n,
                x: newX,
                y: newY,
                side:
                  n.type === "birth"
                    ? "center"
                    : newX < 0
                    ? "internal"
                    : "external",
              }
            : n
        ),
      }));
    }
  };

  const onCanvasPointerUp = () => {
    panRef.current.panning = false;
    canvasRef.current?.classList.remove("is-panning");
    if (dragRef.current.dragging) {
      const wasMoved = dragRef.current.moved;
      const id = dragRef.current.nodeId;
      dragRef.current.dragging = false;
      dragRef.current.nodeId = null;
      if (!wasMoved) {
        setSelectedId(id);
      }
    }
  };

  // ---------- Zoom ----------
  const onWheel = (e) => {
    e.preventDefault();
    const delta = -e.deltaY * 0.0015;
    setState((s) => {
      const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, s.viewport.zoom * (1 + delta)));
      // Zoom centered on cursor
      const rect = canvasRef.current.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const ratio = newZoom / s.viewport.zoom;
      const nx = cx - (cx - s.viewport.x) * ratio;
      const ny = cy - (cy - s.viewport.y) * ratio;
      return { ...s, viewport: { x: nx, y: ny, zoom: newZoom } };
    });
  };

  const adjustZoom = (factor) => {
    setState((s) => {
      const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, s.viewport.zoom * factor));
      const rect = canvasRef.current.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const ratio = newZoom / s.viewport.zoom;
      const nx = cx - (cx - s.viewport.x) * ratio;
      const ny = cy - (cy - s.viewport.y) * ratio;
      return { ...s, viewport: { x: nx, y: ny, zoom: newZoom } };
    });
  };

  // ---------- Node dragging ----------
  const onNodePointerDown = (node) => (e) => {
    e.stopPropagation();
    if (node.type === "birth") return; // Birth stays anchored
    dragRef.current = {
      dragging: true,
      nodeId: node.id,
      startX: e.clientX,
      startY: e.clientY,
      nodeStartX: node.x,
      nodeStartY: node.y,
      moved: false,
    };
  };

  const onNodeClick = (node) => (e) => {
    e.stopPropagation();
    // Only open editor if it wasn't a drag
    if (dragRef.current.moved) return;
    setSelectedId(node.id);
  };

  // ---------- Actions ----------
  const addMilestone = (side) => {
    const slot = findFreeSlot(state.nodes, side);
    const id = uuid();
    const newNode = {
      id,
      type: "milestone",
      side,
      title: "",
      date: "",
      description: "",
      emotion: "neutral",
      tags: [],
      photo: null,
      x: slot.x,
      y: slot.y,
    };
    setState((s) => ({ ...s, nodes: [...s.nodes, newNode] }));
    setSelectedId(id);
  };

  const updateNode = (next) => {
    setState((s) => ({
      ...s,
      nodes: s.nodes.map((n) => (n.id === next.id ? next : n)),
    }));
  };

  const deleteNode = () => {
    if (!selectedId || selectedId === "birth") return;
    setState((s) => ({ ...s, nodes: s.nodes.filter((n) => n.id !== selectedId) }));
    setSelectedId(null);
    toast.success("Milestone released", { duration: 1800 });
  };

  const flipSide = () => {
    setState((s) => ({
      ...s,
      nodes: s.nodes.map((n) =>
        n.id === selectedId && n.type !== "birth"
          ? {
              ...n,
              side: n.side === "internal" ? "external" : "internal",
              x: -n.x,
            }
          : n
      ),
    }));
  };

  const recenter = () => {
    const el = canvasRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setState((s) => ({
      ...s,
      viewport: { x: rect.width / 2, y: rect.height / 2, zoom: 1 },
    }));
  };

  const clearMap = () => {
    setState((s) => ({
      ...s,
      nodes: s.nodes.filter((n) => n.id === "birth"),
    }));
    setSelectedId(null);
    toast.success("Map cleared. The page is blank again.", { duration: 2000 });
  };

  const handleExportJSON = () => {
    exportStateAsJSON(state);
    toast.success("Life map exported", { duration: 1600 });
  };

  const handleExportPNG = async () => {
    try {
      const html2canvas = (await import("html2canvas")).default;
      const target = canvasRef.current;
      if (!target) return;
      const canvas = await html2canvas(target, {
        backgroundColor: "#F9F4E9",
        scale: 2,
        logging: false,
        useCORS: true,
      });
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `lifemap-${new Date().toISOString().slice(0, 10)}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success("PNG saved", { duration: 1600 });
      });
    } catch (e) {
      console.error(e);
      toast.error("Could not export PNG");
    }
  };

  const handleImport = async (file) => {
    try {
      const next = await importStateFromJSON(file);
      setState(next);
      setSelectedId(null);
      toast.success("Life map loaded", { duration: 1800 });
    } catch (e) {
      toast.error("Could not read this file");
    }
  };

  const closeWelcome = () => {
    setShowWelcome(false);
    setState((s) => ({ ...s, meta: { ...s.meta, firstLaunch: false } }));
  };

  const selectedNode = state.nodes.find((n) => n.id === selectedId) || null;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#F9F4E9]">
      {/* Subtle split background: external vs internal */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 bottom-0 left-0 right-1/2 bg-[#FDF8F5]" />
        <div className="absolute top-0 bottom-0 right-0 left-1/2 bg-[#F4F7F4]" />
        <div className="absolute inset-0 canvas-grain opacity-40" />
        <div className="absolute top-0 bottom-0 left-1/2 w-px bg-gradient-to-b from-transparent via-[#D9D2C3] to-transparent" />
      </div>

      {/* Section labels */}
      <div className="absolute top-8 left-10 z-10 pointer-events-none">
        <p className="text-[11px] uppercase tracking-[0.32em] text-[#A3B28F]">Internal</p>
        <p className="font-serif text-2xl italic text-[#4A4B4D]/70 mt-0.5">Inner world</p>
      </div>
      <div className="absolute top-8 right-10 z-10 text-right pointer-events-none">
        <p className="text-[11px] uppercase tracking-[0.32em] text-[#D9A778]">External</p>
        <p className="font-serif text-2xl italic text-[#4A4B4D]/70 mt-0.5">Outer world</p>
      </div>

      {/* The pannable / zoomable canvas */}
      <div
        ref={canvasRef}
        className="life-canvas absolute inset-0 z-10"
        onPointerDown={onCanvasPointerDown}
        onPointerMove={onCanvasPointerMove}
        onPointerUp={onCanvasPointerUp}
        onPointerLeave={onCanvasPointerUp}
        onWheel={onWheel}
        data-testid="life-canvas"
      >
        <div
          ref={worldRef}
          className="absolute top-0 left-0"
          style={{
            transform: `translate(${state.viewport.x}px, ${state.viewport.y}px) scale(${state.viewport.zoom})`,
            transformOrigin: "0 0",
            width: 0,
            height: 0,
          }}
        >
          <Connections nodes={state.nodes} />
          {state.nodes.map((n) => (
            <MilestoneNode
              key={n.id}
              node={n}
              onPointerDown={onNodePointerDown(n)}
              onClick={onNodeClick(n)}
              isSelected={selectedId === n.id}
            />
          ))}
        </div>
      </div>

      {/* Zoom controls */}
      <div className="fixed bottom-6 right-6 z-30 flex flex-col gap-1.5 bg-[#FFFDFB]/90 backdrop-blur-sm border border-[#E5E0D8] rounded-full p-1.5 shadow-[0_4px_18px_rgba(109,91,63,0.07)]">
        <button
          onClick={() => adjustZoom(1.15)}
          className="w-9 h-9 flex items-center justify-center text-[#4A4B4D] hover:bg-[#F9F4E9] rounded-full transition-colors"
          aria-label="Zoom in"
          data-testid="zoom-in-button"
        >
          <ZoomIn size={16} />
        </button>
        <button
          onClick={() => adjustZoom(1 / 1.15)}
          className="w-9 h-9 flex items-center justify-center text-[#4A4B4D] hover:bg-[#F9F4E9] rounded-full transition-colors"
          aria-label="Zoom out"
          data-testid="zoom-out-button"
        >
          <ZoomOut size={16} />
        </button>
        <div className="text-[10px] text-center text-[#9A9B9D] font-medium pb-1" data-testid="zoom-level">
          {Math.round(state.viewport.zoom * 100)}%
        </div>
      </div>

      <CanvasToolbar
        onAdd={addMilestone}
        onCenter={recenter}
        onExportJSON={handleExportJSON}
        onExportPNG={handleExportPNG}
        onImport={handleImport}
        onClear={clearMap}
      />

      <Legend />

      <MilestoneEditor
        node={selectedNode}
        onChange={updateNode}
        onClose={() => setSelectedId(null)}
        onDelete={deleteNode}
        onFlipSide={flipSide}
      />

      <WelcomeDialog open={showWelcome} onClose={closeWelcome} />

      {/* Tiny brand mark */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        <p className="font-serif italic text-sm text-[#A8A9AB]" data-testid="brand-mark">
          lifeline · your story, mapped
        </p>
      </div>
    </div>
  );
};

export default LifeMap;
