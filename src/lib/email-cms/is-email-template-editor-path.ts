/** Full-height studio layout for template edit screens only (not list pages). */
export function isEmailTemplateEditorPath(pathname: string): boolean {
  if (pathname === '/admin/marketing/emails/templates/new') {
    return true;
  }

  const segments = pathname.split('/').filter(Boolean);
  // /admin/email/templates/:key
  if (
    segments.length === 4 &&
    segments[0] === 'admin' &&
    segments[1] === 'email' &&
    segments[2] === 'templates'
  ) {
    return true;
  }

  // /admin/marketing/emails/templates/:id (not .../templates or .../templates/new)
  if (
    segments.length === 5 &&
    segments[0] === 'admin' &&
    segments[1] === 'marketing' &&
    segments[2] === 'emails' &&
    segments[3] === 'templates' &&
    segments[4] !== 'new'
  ) {
    return true;
  }

  return false;
}
