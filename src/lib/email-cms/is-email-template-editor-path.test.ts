import { describe, expect, it } from 'vitest';
import { isEmailTemplateEditorPath } from '@/lib/email-cms/is-email-template-editor-path';

describe('isEmailTemplateEditorPath', () => {
  it('matches transactional template edit by key', () => {
    expect(isEmailTemplateEditorPath('/admin/email/templates/ADMIN_INVITE')).toBe(true);
  });

  it('does not match template lists', () => {
    expect(isEmailTemplateEditorPath('/admin/email/templates')).toBe(false);
    expect(isEmailTemplateEditorPath('/admin/marketing/emails/templates')).toBe(false);
  });

  it('matches marketing template new and edit', () => {
    expect(isEmailTemplateEditorPath('/admin/marketing/emails/templates/new')).toBe(true);
    expect(isEmailTemplateEditorPath('/admin/marketing/emails/templates/abc-123')).toBe(true);
  });
});
