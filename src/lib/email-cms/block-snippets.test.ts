import { describe, expect, it } from 'vitest';
import { buildPlaceholderToken, EMAIL_BLOCK_SNIPPETS } from '@/lib/email-cms/block-snippets';

describe('email block snippets', () => {
  it('exposes mobile-friendly inline styles', () => {
    for (const snippet of EMAIL_BLOCK_SNIPPETS) {
      expect(snippet.html).toContain('font-size:');
      expect(snippet.html).not.toContain('<script');
    }
  });

  it('buildPlaceholderToken wraps names in double braces', () => {
    expect(buildPlaceholderToken('inviteUrl')).toBe('{{inviteUrl}}');
  });
});
