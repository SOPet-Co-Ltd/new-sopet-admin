const DOUBLE_VAR_PATTERN = /\{\{\s*([a-zA-Z][a-zA-Z0-9_]*)\s*\}\}/g;

export const MARKETING_PLACEHOLDER_NAMES = ['customerName', 'unsubscribeUrl'] as const;

export const SAMPLE_MARKETING_PREVIEW_VARS = {
  customerName: 'คุณสมชาย',
  unsubscribeUrl: 'https://sopet.co.th/unsubscribe?token=sample',
} as const;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function mergeMarketingTemplate(
  template: string,
  vars: { customerName: string; unsubscribeUrl: string },
): string {
  return template.replace(DOUBLE_VAR_PATTERN, (_match, name: string) => {
    if (name === 'customerName') {
      return escapeHtml(vars.customerName);
    }
    if (name === 'unsubscribeUrl') {
      return escapeHtml(vars.unsubscribeUrl);
    }
    return '';
  });
}

export function appendMarketingUnsubscribeFooter(bodyHtml: string, unsubscribeUrl: string): string {
  const footer = `<p style="font-size:12px;color:#666;margin-top:24px;">
  หากไม่ต้องการรับอีเมลการตลาดอีก <a href="${escapeHtml(unsubscribeUrl)}">ยกเลิกการรับข่าวสาร</a>
</p>`;
  if (/<\/body>/i.test(bodyHtml)) {
    return bodyHtml.replace(/<\/body>/i, `${footer}</body>`);
  }
  return `${bodyHtml}${footer}`;
}

export function buildMarketingClientPreview(fields: {
  subject: string;
  previewText: string;
  bodyHtml: string;
}): { subject: string; html: string } {
  const vars = SAMPLE_MARKETING_PREVIEW_VARS;
  let html = mergeMarketingTemplate(fields.bodyHtml, vars);
  html = appendMarketingUnsubscribeFooter(html, vars.unsubscribeUrl);
  if (fields.previewText.trim()) {
    const hiddenPreview = mergeMarketingTemplate(fields.previewText, vars);
    html = `<div style="display:none;max-height:0;overflow:hidden;">${hiddenPreview}</div>` + html;
  }
  return {
    subject: mergeMarketingTemplate(fields.subject, vars),
    html,
  };
}

export const MARKETING_PLACEHOLDER_INFOS = [
  {
    name: 'customerName',
    sample: SAMPLE_MARKETING_PREVIEW_VARS.customerName,
    required: false,
    trustedHtml: false,
  },
  {
    name: 'unsubscribeUrl',
    sample: SAMPLE_MARKETING_PREVIEW_VARS.unsubscribeUrl,
    required: false,
    trustedHtml: false,
  },
] as const;
