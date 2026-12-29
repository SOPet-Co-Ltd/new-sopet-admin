'use client';

import { useMemo } from 'react';

const SAMPLE_CONTENT = `<p style="margin:0;font-size:16px;line-height:1.7;color:#3D3D3D;">ตัวอย่างเนื้อหาอีเมล — ข้อความจริงมาจากเทมเพลตแต่ละเส้นทาง</p>`;

const SAMPLE_LOGO = 'https://example.com/images/email/sopet-logo-white.png';

export function EmailContainerShellPreview({ htmlShell }: { htmlShell: string }) {
  const previewDoc = useMemo(() => {
    if (!htmlShell.trim()) {
      return null;
    }
    return htmlShell
      .replace(/\{\{\{\s*content\s*\}\}\}/g, SAMPLE_CONTENT)
      .replace(/\{\{\s*logoUrl\s*\}\}/g, SAMPLE_LOGO);
  }, [htmlShell]);

  return (
    <section
      aria-label="ตัวอย่างคอนเทนเนอร์"
      className="rounded-xl border border-border bg-primary-tint p-4"
    >
      <h2 className="mb-3 text-sm font-semibold text-ink">ตัวอย่างโครง</h2>
      {!previewDoc ? (
        <p className="text-sm text-muted-foreground">เพิ่ม HTML โครงเพื่อดูตัวอย่าง</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
          <iframe
            title="ตัวอย่างคอนเทนเนอร์อีเมล"
            srcDoc={previewDoc}
            sandbox="allow-same-origin"
            referrerPolicy="no-referrer"
            className="block w-full bg-white"
            style={{ height: 480, minHeight: 360 }}
          />
        </div>
      )}
    </section>
  );
}
