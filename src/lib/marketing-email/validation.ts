import { findBlockedHtmlConstructs, findUnknownPlaceholders } from '@/lib/email-cms/validation';
import { MARKETING_PLACEHOLDER_NAMES } from '@/lib/marketing-email/preview';

export function collectMarketingContentErrors(fields: {
  subject: string;
  previewText: string;
  bodyHtml: string;
}): string[] {
  const errors: string[] = [];
  const allowed = [...MARKETING_PLACEHOLDER_NAMES];

  if (!fields.subject.trim()) {
    errors.push('กรุณากรอกหัวข้ออีเมล');
  }
  if (!fields.bodyHtml.trim()) {
    errors.push('กรุณากรอกเนื้อหาอีเมล');
  }

  for (const text of [fields.subject, fields.previewText, fields.bodyHtml]) {
    const unknown = findUnknownPlaceholders(text, allowed);
    if (unknown.length > 0) {
      errors.push(
        `พบตัวแปรที่ไม่รองรับ: ${unknown.map((name) => `{{${name}}}`).join(', ')} — ใช้ได้เฉพาะ customerName และ unsubscribeUrl`,
      );
      break;
    }
    errors.push(...findBlockedHtmlConstructs(text));
  }

  return [...new Set(errors)];
}
