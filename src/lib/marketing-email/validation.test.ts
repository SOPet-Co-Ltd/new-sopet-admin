import { describe, expect, it } from 'vitest';
import { collectMarketingContentErrors } from '@/lib/marketing-email/validation';

describe('collectMarketingContentErrors', () => {
  it('rejects unknown placeholders', () => {
    const errors = collectMarketingContentErrors({
      subject: 'Hi',
      previewText: '',
      bodyHtml: '<p>{{badVar}}</p>',
    });
    expect(errors.some((message) => message.includes('badVar'))).toBe(true);
  });

  it('accepts allowed marketing placeholders', () => {
    const errors = collectMarketingContentErrors({
      subject: 'Hi {{customerName}}',
      previewText: '',
      bodyHtml: '<p>{{customerName}} <a href="{{unsubscribeUrl}}">x</a></p>',
    });
    expect(errors.filter((message) => message.includes('ไม่รองรับ'))).toHaveLength(0);
  });
});
