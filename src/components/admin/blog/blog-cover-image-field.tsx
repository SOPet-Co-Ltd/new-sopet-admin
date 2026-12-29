'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useImageUpload } from '@/hooks/useImageUpload';
import {
  getFolderUploadRules,
  imageUploadMessages,
  validateImageAspectRatio,
  validateImageFile,
} from '@/lib/api/upload';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

type BlogCoverImageFieldProps = {
  label?: string;
  value: string | null;
  onChange: (url: string) => void;
  onClear?: () => void;
  disabled?: boolean;
  error?: string;
  id?: string;
};

export function BlogCoverImageField({
  label = 'รูปปก',
  value,
  onChange,
  onClear,
  disabled = false,
  error,
  id,
}: BlogCoverImageFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement>(null);
  const { upload, isUploading, error: uploadError, clearError, setError } = useImageUpload('blog');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const rules = getFolderUploadRules('blog');

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    clearError();

    const typeOrSizeError = validateImageFile(file, 'blog');
    if (typeOrSizeError) {
      setError(typeOrSizeError);
      return;
    }

    const aspectRatioError = await validateImageAspectRatio(file, 'blog');
    if (aspectRatioError) {
      setError(aspectRatioError);
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);

    try {
      const result = await upload(file);
      onChange(result.url);
    } catch {
      setPreviewUrl(value || null);
    }
  }

  const displayUrl = previewUrl || value || null;
  const message = error ?? uploadError;

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId}>{label}</Label>
      <div className="relative mt-1.5 aspect-video w-full overflow-hidden rounded-lg border border-border bg-surface">
        {displayUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={displayUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full min-h-[8rem] items-center justify-center text-sm text-muted-foreground">
            ไม่มีรูปปก
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={rules.acceptedTypes.join(',')}
          className="sr-only"
          disabled={disabled || isUploading}
          onChange={(event) => void handleFileChange(event)}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-1 sm:flex-none"
          disabled={disabled || isUploading}
          onClick={() => inputRef.current?.click()}
        >
          {isUploading ? 'กำลังอัปโหลด...' : value ? 'เปลี่ยนรูปภาพ' : 'เลือกรูปภาพ'}
        </Button>
        {onClear && value ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || isUploading}
            onClick={() => onClear()}
          >
            ล้างรูป
          </Button>
        ) : null}
      </div>
      <p className="text-xs text-muted-foreground">{rules.helperText}</p>
      {message ? (
        <p className="text-xs text-danger" role="alert">
          {message}
        </p>
      ) : null}
      {!message && isUploading ? (
        <p className="text-xs text-muted-foreground" aria-live="polite">
          กำลังแปลงเป็น WebP และอัปโหลด...
        </p>
      ) : null}
    </div>
  );
}

export { imageUploadMessages };
