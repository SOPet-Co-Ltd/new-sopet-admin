/**
 * Email-safe HTML snippets aligned with sopet-backend `email-layout.ts`.
 * Placeholders use `{{name}}` for admin merge fields.
 */

export interface EmailBlockSnippet {
  id: string;
  label: string;
  html: string;
}

export const EMAIL_BLOCK_SNIPPETS: EmailBlockSnippet[] = [
  {
    id: 'heading',
    label: 'หัวข้อ',
    html: `<h1 style="margin:0 0 8px;font-size:22px;line-height:1.4;color:#1A1A1A;">หัวข้อ</h1>
<p style="margin:0 0 20px;font-size:16px;line-height:1.7;color:#3D3D3D;">คำอธิบายสั้นๆ</p>`,
  },
  {
    id: 'paragraph',
    label: 'ย่อหน้า',
    html: `<p style="margin:0 0 16px;font-size:16px;line-height:1.7;color:#3D3D3D;">ข้อความของคุณ</p>`,
  },
  {
    id: 'callout',
    label: 'กล่องเน้น',
    html: `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:0 0 24px;">
  <tr><td style="padding:16px 18px;background:#F2EBFC;border-left:4px solid #9C6ADE;border-radius:12px;">
    <p style="margin:0;font-size:16px;line-height:1.7;color:#3D3D3D;">ข้อความสำคัญ</p>
  </td></tr>
</table>`,
  },
  {
    id: 'fact',
    label: 'ข้อมูล (แบบซ้อน)',
    html: `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:0 0 24px;background:#F9F6FE;border:1px solid #E7DBF9;border-radius:12px;">
  <tr><td style="padding:16px 18px;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
      <tr>
        <td style="padding:12px 0;">
          <div style="font-size:14px;line-height:1.5;color:#5C5C5C;">ชื่อฟิลด์</div>
          <div style="font-size:16px;line-height:1.5;font-weight:600;color:#1A1A1A;margin-top:4px;">{{ค่า}}</div>
        </td>
      </tr>
    </table>
  </td></tr>
</table>`,
  },
  {
    id: 'button',
    label: 'ปุ่ม',
    html: `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:24px 0 8px;">
  <tr>
    <td align="left">
      <table cellpadding="0" cellspacing="0" role="presentation">
        <tr>
          <td bgcolor="#884ECF" style="background-color:#884ECF;border-radius:8px;">
            <a href="{{ลิงก์}}" style="display:inline-block;padding:14px 24px;color:#ffffff;text-decoration:none;font-weight:600;font-size:16px;line-height:1.25;">ข้อความปุ่ม</a>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>`,
  },
  {
    id: 'note',
    label: 'หมายเหตุ',
    html: `<p style="margin:18px 0 0;font-size:14px;line-height:1.6;color:#5C5C5C;text-align:left;">หมายเหตุท้ายอีเมล</p>`,
  },
];

export function buildPlaceholderToken(name: string): string {
  return `{{${name}}}`;
}
