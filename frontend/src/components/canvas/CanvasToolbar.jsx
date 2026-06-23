import React, { useRef } from "react";
import { Plus, Download, Upload, Trash2, Compass, FileJson } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export const CanvasToolbar = ({
  onAdd,
  onCenter,
  onExportJSON,
  onExportPNG,
  onImport,
  onClear,
}) => {
  const fileRef = useRef(null);

  return (
    <div
      className="fixed top-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-[#FFFDFB]/90 backdrop-blur-sm border border-[#E5E0D8] rounded-full px-3 py-2 shadow-[0_4px_18px_rgba(109,91,63,0.08)]"
      data-testid="canvas-toolbar"
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="sm"
            className="rounded-full bg-[#A3B28F] hover:bg-[#94A581] text-white border-0 px-4 h-9 font-medium gap-2"
            data-testid="toolbar-add-button"
          >
            <Plus size={16} strokeWidth={2.5} />
            Add milestone
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="center"
          className="bg-[#FFFDFB] border-[#E5E0D8] rounded-xl"
        >
          <DropdownMenuItem
            onClick={() => onAdd("internal")}
            className="cursor-pointer focus:bg-[#F9F4E9] py-2.5"
            data-testid="toolbar-add-internal"
          >
            <span
              className="inline-block w-2.5 h-2.5 rounded-full mr-2.5"
              style={{ backgroundColor: "#A49BAE" }}
            />
            <span className="font-medium text-[#4A4B4D]">Internal</span>
            <span className="ml-2 text-xs text-[#9A9B9D]">— emotions, beliefs</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => onAdd("external")}
            className="cursor-pointer focus:bg-[#F9F4E9] py-2.5"
            data-testid="toolbar-add-external"
          >
            <span
              className="inline-block w-2.5 h-2.5 rounded-full mr-2.5"
              style={{ backgroundColor: "#D9A778" }}
            />
            <span className="font-medium text-[#4A4B4D]">External</span>
            <span className="ml-2 text-xs text-[#9A9B9D]">— events, places</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <span className="h-6 w-px bg-[#E5E0D8] mx-1" />

      <Button
        size="sm"
        variant="ghost"
        onClick={onCenter}
        className="rounded-full h-9 px-3 text-[#4A4B4D] hover:bg-[#F9F4E9] gap-2"
        data-testid="toolbar-center-button"
      >
        <Compass size={15} />
        <span className="text-sm">Re-center</span>
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="sm"
            variant="ghost"
            className="rounded-full h-9 px-3 text-[#4A4B4D] hover:bg-[#F9F4E9] gap-2"
            data-testid="toolbar-export-button"
          >
            <Download size={15} />
            <span className="text-sm">Export</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="bg-[#FFFDFB] border-[#E5E0D8] rounded-xl">
          <DropdownMenuItem
            onClick={onExportPNG}
            className="cursor-pointer focus:bg-[#F9F4E9]"
            data-testid="toolbar-export-png"
          >
            <Download size={14} className="mr-2" />
            Export as PNG
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={onExportJSON}
            className="cursor-pointer focus:bg-[#F9F4E9]"
            data-testid="toolbar-export-json"
          >
            <FileJson size={14} className="mr-2" />
            Export as JSON
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button
        size="sm"
        variant="ghost"
        onClick={() => fileRef.current?.click()}
        className="rounded-full h-9 px-3 text-[#4A4B4D] hover:bg-[#F9F4E9] gap-2"
        data-testid="toolbar-import-button"
      >
        <Upload size={15} />
        <span className="text-sm">Import</span>
      </Button>
      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        className="hidden"
        data-testid="toolbar-import-input"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onImport(f);
          e.target.value = "";
        }}
      />

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            size="sm"
            variant="ghost"
            className="rounded-full h-9 w-9 p-0 text-[#C58F8F] hover:bg-[#FBEFEF] hover:text-[#A56F6F]"
            data-testid="toolbar-clear-button"
            aria-label="Clear map"
          >
            <Trash2 size={15} />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent className="bg-[#FFFDFB] border-[#E5E0D8] rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-2xl text-[#4A4B4D]">
              Clear your life map?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[#7D7E80]">
              This will remove every milestone except Birth. Consider exporting first — this cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full border-[#E5E0D8]" data-testid="confirm-clear-cancel">
              Keep map
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={onClear}
              className="rounded-full bg-[#C58F8F] hover:bg-[#B57979] text-white"
              data-testid="confirm-clear-action"
            >
              Yes, clear it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
