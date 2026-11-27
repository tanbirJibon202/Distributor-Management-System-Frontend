"use client";

import { ImageUp, Loader2, UploadCloud } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Picks an image, previews it locally, and uploads it with a live progress
 * bar. The same limits as the backend's multer config (JPEG/PNG/WebP, 5 MB)
 * are checked first so a bad file never leaves the browser.
 */
export function ImageUploadDialog({
  open,
  onOpenChange,
  title,
  description,
  currentUrl,
  upload,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  currentUrl?: string | null;
  upload: (file: File, onProgress: (pct: number) => void) => Promise<unknown>;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Each object URL is released when it is replaced or the dialog unmounts.
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const close = (next: boolean) => {
    if (!next) {
      setFile(null);
      setPreview(null);
      setProgress(null);
    }
    onOpenChange(next);
  };

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (!TYPES.includes(f.type)) return toast.error("Only JPEG, PNG and WebP images are accepted");
    if (f.size > MAX_BYTES) return toast.error("Image is too large — the limit is 5 MB");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const start = async () => {
    if (!file) return;
    setProgress(0);
    try {
      await upload(file, setProgress);
      close(false);
    } catch {
      setProgress(null);
    }
  };

  const shown = preview ?? currentUrl ?? null;
  const uploading = progress !== null;

  return (
    <Dialog open={open} onOpenChange={(o) => !uploading && close(o)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files[0]); }}
          disabled={uploading}
          className={cn(
            "relative flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed bg-muted/40 text-sm text-muted-foreground transition-colors outline-none hover:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/50",
            dragging && "border-primary bg-primary/5",
          )}
        >
          {shown ? (
            <Image src={shown} alt="Preview" fill sizes="(max-width: 640px) 100vw, 460px" className="object-contain" unoptimized={Boolean(preview)} />
          ) : (
            <>
              <UploadCloud className="size-8 text-primary" aria-hidden />
              <span><span className="font-medium text-foreground">Click to choose</span> or drag an image here</span>
              <span className="text-xs">JPEG, PNG or WebP · up to 5 MB</span>
            </>
          )}
        </button>
        <input ref={inputRef} type="file" accept={TYPES.join(",")} className="sr-only" onChange={(e) => pick(e.target.files?.[0])} aria-label="Choose image file" />
        {file && (
          <p className="truncate text-xs text-muted-foreground">{file.name} · {(file.size / 1024).toFixed(0)} KB</p>
        )}
        {uploading && (
          <div className="flex flex-col gap-1.5" role="status" aria-live="polite">
            <Progress value={progress} aria-label="Upload progress" />
            <p className="text-xs text-muted-foreground tabular-nums">{progress < 100 ? `Uploading… ${progress}%` : "Processing on Cloudinary…"}</p>
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" disabled={uploading} onClick={() => close(false)}>Cancel</Button>
          <Button disabled={!file || uploading} onClick={start}>
            {uploading ? <Loader2 className="animate-spin" /> : <ImageUp />} Upload
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
