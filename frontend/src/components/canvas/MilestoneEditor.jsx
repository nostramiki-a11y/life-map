import React, { useEffect, useState, useRef } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, ImagePlus, X, ArrowLeftRight } from "lucide-react";
import { EMOTIONS } from "@/lib/emotions";

export const MilestoneEditor = ({ node, onChange, onClose, onDelete, onFlipSide }) => {
  const [local, setLocal] = useState(node);
  const [tagInput, setTagInput] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    setLocal(node);
    setTagInput("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node?.id]);

  if (!node) return null;
  // If the prop just changed but the local state hasn't synced yet, fall back to prop.
  const current = local && local.id === node.id ? local : node;
  const isBirth = node.type === "birth";

  const update = (patch) => {
    const next = { ...current, ...patch };
    setLocal(next);
    onChange(next);
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (!t) return;
    if ((current.tags || []).includes(t)) {
      setTagInput("");
      return;
    }
    update({ tags: [...(current.tags || []), t] });
    setTagInput("");
  };

  const removeTag = (t) => {
    update({ tags: (current.tags || []).filter((x) => x !== t) });
  };

  const handlePhoto = (file) => {
    if (!file) return;
    if (file.size > 1024 * 1024 * 3) {
      // Avoid blowing localStorage quota
      alert("Please choose a photo under 3MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => update({ photo: reader.result });
    reader.readAsDataURL(file);
  };

  return (
    <Sheet open={!!node} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-[440px] bg-[#FFFDFB] border-l border-[#E5E0D8] p-0 overflow-y-auto"
        data-testid="milestone-editor"
      >
        <SheetHeader className="px-8 pt-8 pb-3">
          <SheetTitle className="sr-only">Edit milestone</SheetTitle>
          <div className="flex items-center justify-between text-xs text-[#9A9B9D] tracking-[0.18em] uppercase">
            <span>
              {isBirth
                ? "The beginning"
                : node.side === "internal"
                ? "Internal · Inner world"
                : "External · Outer world"}
            </span>
            {!isBirth && (
              <button
                onClick={onFlipSide}
                className="flex items-center gap-1.5 normal-case tracking-normal text-[11px] text-[#7D7E80] hover:text-[#4A4B4D] transition-colors"
                data-testid="editor-flip-side"
              >
                <ArrowLeftRight size={12} />
                Flip side
              </button>
            )}
          </div>
        </SheetHeader>

        <div className="px-8 pb-10 flex flex-col gap-7">
          <Input
            value={current.title || ""}
            onChange={(e) => update({ title: e.target.value })}
            placeholder={isBirth ? "Birth" : "A moment that mattered…"}
            className="font-serif text-3xl border-0 border-b border-[#E5E0D8] rounded-none px-0 py-2 bg-transparent text-[#4A4B4D] placeholder:text-[#C9C0AE] focus-visible:ring-0 focus-visible:border-[#D9A778] h-auto"
            data-testid="editor-title-input"
            disabled={isBirth}
          />

          <div className="flex flex-col gap-2">
            <label className="text-xs uppercase tracking-[0.18em] text-[#9A9B9D]">
              When
            </label>
            <Input
              type="date"
              value={current.date || ""}
              onChange={(e) => update({ date: e.target.value })}
              className="bg-[#F9F4E9] border-[#E5E0D8] rounded-xl text-[#4A4B4D] focus-visible:ring-[#D9A778]"
              data-testid="editor-date-input"
            />
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-xs uppercase tracking-[0.18em] text-[#9A9B9D]">
              How it felt
            </label>
            <div className="flex flex-wrap gap-2">
              {EMOTIONS.map((e) => {
                const active = current.emotion === e.id;
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => update({ emotion: e.id })}
                    className={`flex items-center gap-2 rounded-full pl-2 pr-3.5 py-1.5 border text-sm transition-all ${
                      active
                        ? "border-[#4A4B4D] bg-[#F9F4E9]"
                        : "border-[#E5E0D8] hover:border-[#C9C0AE]"
                    }`}
                    data-testid={`editor-emotion-${e.id}`}
                  >
                    <span
                      className="inline-block w-3.5 h-3.5 rounded-full"
                      style={{ backgroundColor: e.color }}
                    />
                    <span className="text-[#4A4B4D]">{e.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs uppercase tracking-[0.18em] text-[#9A9B9D]">
              The story
            </label>
            <Textarea
              value={current.description || ""}
              onChange={(e) => update({ description: e.target.value })}
              placeholder="Write freely. What happened, what shifted, what stayed…"
              rows={6}
              className="bg-[#F9F4E9] border-[#E5E0D8] rounded-xl text-[#4A4B4D] placeholder:text-[#C9C0AE] focus-visible:ring-[#D9A778] leading-relaxed resize-none"
              data-testid="editor-description-input"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs uppercase tracking-[0.18em] text-[#9A9B9D]">
              A photo, if you have one
            </label>
            {current.photo ? (
              <div className="relative rounded-xl overflow-hidden border border-[#E5E0D8]" data-testid="editor-photo-preview">
                <img src={current.photo} alt="" className="w-full h-44 object-cover" />
                <button
                  onClick={() => update({ photo: null })}
                  className="absolute top-2 right-2 bg-[#FFFDFB]/90 hover:bg-[#FFFDFB] rounded-full p-1.5 border border-[#E5E0D8]"
                  data-testid="editor-photo-remove"
                  aria-label="Remove photo"
                >
                  <X size={14} className="text-[#4A4B4D]" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-[#E5E0D8] bg-[#F9F4E9]/60 hover:bg-[#F9F4E9] rounded-xl py-8 text-[#9A9B9D] hover:text-[#7D7E80] transition-colors"
                data-testid="editor-photo-add"
              >
                <ImagePlus size={20} />
                <span className="text-sm">Add a photo</span>
                <span className="text-[11px]">Up to 3MB · stays on your device</span>
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhoto(e.target.files?.[0])}
              data-testid="editor-photo-input"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs uppercase tracking-[0.18em] text-[#9A9B9D]">
              Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(current.tags || []).map((t) => (
                <Badge
                  key={t}
                  variant="secondary"
                  className="bg-[#F9F4E9] border border-[#E5E0D8] text-[#4A4B4D] hover:bg-[#F4EEDF] rounded-full pl-3 pr-1.5 py-1 gap-1.5 font-normal"
                  data-testid={`editor-tag-${t}`}
                >
                  {t}
                  <button onClick={() => removeTag(t)} className="hover:text-[#C58F8F]" aria-label={`Remove tag ${t}`}>
                    <X size={12} />
                  </button>
                </Badge>
              ))}
            </div>
            <Input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addTag();
                }
              }}
              onBlur={addTag}
              placeholder="Press Enter to add"
              className="bg-[#F9F4E9] border-[#E5E0D8] rounded-xl text-[#4A4B4D] placeholder:text-[#C9C0AE] focus-visible:ring-[#D9A778]"
              data-testid="editor-tag-input"
            />
          </div>

          {!isBirth && (
            <div className="pt-3 border-t border-[#E5E0D8] flex justify-between items-center">
              <Button
                variant="ghost"
                onClick={onDelete}
                className="text-[#C58F8F] hover:text-[#A56F6F] hover:bg-[#FBEFEF] rounded-full gap-2"
                data-testid="editor-delete-button"
              >
                <Trash2 size={14} />
                Delete this milestone
              </Button>
              <Button
                onClick={onClose}
                className="rounded-full bg-[#A3B28F] hover:bg-[#94A581] text-white"
                data-testid="editor-done-button"
              >
                Done
              </Button>
            </div>
          )}
          {isBirth && (
            <div className="pt-3 border-t border-[#E5E0D8] flex justify-end">
              <Button
                onClick={onClose}
                className="rounded-full bg-[#A3B28F] hover:bg-[#94A581] text-white"
                data-testid="editor-done-button"
              >
                Done
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
