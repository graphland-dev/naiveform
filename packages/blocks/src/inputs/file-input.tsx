import type { FileBlock } from "@repo/types";
import { useState } from "react";
import { defaultInputClass } from "./constants";

export interface FileInputProps {
  block: FileBlock;
  value?: string;
  onChange?: (url: string) => void;
  onUpload?: (file: File) => Promise<string>;
  error?: { message?: string };
  className?: string;
  disabled?: boolean;
}

export function FileInput({
  block,
  value,
  onChange,
  onUpload,
  error,
  className = defaultInputClass,
  disabled,
}: FileInputProps) {
  const { id, settings } = block;
  const accept = settings?.accept ?? "*/*";
  const maxSizeMb = settings?.maxSizeMb ?? 10;
  const isPreview = disabled || !onUpload;
  const [localError, setLocalError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const message = localError ?? error?.message;

  return (
    <div className="space-y-2">
      <input
        id={id}
        type="file"
        accept={accept}
        disabled={isPreview || uploading}
        className={className}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file || !onUpload) return;
          setLocalError(null);
          if (file.size > maxSizeMb * 1024 * 1024) {
            event.target.value = "";
            setLocalError(`File must be under ${maxSizeMb}MB`);
            return;
          }
          try {
            setUploading(true);
            const url = await onUpload(file);
            onChange?.(url);
          } catch (err) {
            event.target.value = "";
            setLocalError(
              err instanceof Error ? err.message : "Upload failed",
            );
          } finally {
            setUploading(false);
          }
        }}
      />
      {uploading ? (
        <p className="text-xs text-muted-foreground">Uploading…</p>
      ) : null}
      {value ? (
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-primary hover:underline break-all"
        >
          {value}
        </a>
      ) : null}
      {message ? (
        <p className="text-sm text-destructive">{message}</p>
      ) : null}
      {!isPreview ? (
        <p className="text-xs text-muted-foreground">Max {maxSizeMb}MB</p>
      ) : null}
    </div>
  );
}
