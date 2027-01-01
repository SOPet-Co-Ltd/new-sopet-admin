export const MAX_BLOG_CUSTOM_JSON_LD_LENGTH = 50_000;
export const MAX_BLOG_CUSTOM_JSON_LD_BLOCKS = 5;
export const MAX_BLOG_CUSTOM_JSON_LD_DEPTH = 12;

export const ALLOWED_BLOG_CUSTOM_JSON_LD_TYPES = [
  'VideoObject',
  'ItemList',
  'MedicalWebPage',
] as const;

export const BLOCKED_BLOG_CUSTOM_JSON_LD_TYPES = [
  'BlogPosting',
  'FAQPage',
  'BreadcrumbList',
] as const;

export type AllowedCustomJsonLdType = (typeof ALLOWED_BLOG_CUSTOM_JSON_LD_TYPES)[number];

const ALLOWED_CONTEXTS = new Set([
  'https://schema.org',
  'https://schema.org/',
  'http://schema.org',
  'http://schema.org/',
]);
const ALLOWED_TYPES_BY_LOWER = new Map<string, string>(
  ALLOWED_BLOG_CUSTOM_JSON_LD_TYPES.map((type) => [type.toLowerCase(), type]),
);
const BLOCKED_TYPES_BY_LOWER = new Map<string, string>(
  BLOCKED_BLOG_CUSTOM_JSON_LD_TYPES.map((type) => [type.toLowerCase(), type]),
);
const BLOCKED_KEYS_LOWER = new Set(['review', 'aggregaterating']);
const FORBIDDEN_JSON_KEYS_LOWER = new Set(['__proto__', 'constructor', 'prototype']);
const FORBIDDEN_NESTED_TYPES_LOWER = new Set(['review', 'aggregaterating']);
const SCHEMA_ORG_PREFIX_PATTERN = /^(?:https?:\/\/(?:www\.)?schema\.org[/#]|schema:)/i;
const PLACEHOLDER_VIDEO_ID_PATTERN = /\bVIDEO_ID\b/;
const PLACEHOLDER_ITEM_PATH_PATTERN = /path-to-item-\d*/i;
const PLACEHOLDER_THUMBNAIL_PATTERN = /https?:\/\/(?:www\.)?sopet\.org\/images\/thumbnail\.jpg\b/i;
const PLACEHOLDER_EXACT_VALUES = new Set(['หัวข้อบทความ', 'คำอธิบายสั้น']);
const PLACEHOLDER_SUBSTRINGS = ['ระบุโรคหรืออาการ', 'ระบุชื่อสัตวแพทย์ผู้ตรวจ'] as const;
const UNSAFE_SCRIPT_PATTERN = /<\/?script|<!--/i;
const UNSAFE_URL_SCHEME_PATTERN = /^\s*(?:javascript|vbscript|data):/i;

function normalizeSchemaTerm(raw: string): string {
  return raw.trim().replace(SCHEMA_ORG_PREFIX_PATTERN, '').toLowerCase();
}

function findCustomJsonLdPlaceholder(value: string): string | null {
  const trimmed = value.trim();
  if (PLACEHOLDER_EXACT_VALUES.has(trimmed)) {
    return trimmed;
  }
  for (const token of PLACEHOLDER_SUBSTRINGS) {
    if (trimmed.includes(token)) {
      return token;
    }
  }
  if (PLACEHOLDER_VIDEO_ID_PATTERN.test(trimmed)) {
    return 'VIDEO_ID';
  }
  const itemPathMatch = PLACEHOLDER_ITEM_PATH_PATTERN.exec(trimmed);
  if (itemPathMatch) {
    return itemPathMatch[0];
  }
  if (PLACEHOLDER_THUMBNAIL_PATTERN.test(trimmed)) {
    return 'sopet.org/images/thumbnail.jpg';
  }
  return null;
}

export type CustomJsonLdTemplateContext = {
  title?: string;
  excerpt?: string;
  coverImageUrl?: string | null;
};

export type CustomJsonLdValidationResult =
  | { status: 'empty' }
  | { status: 'valid'; types: string[] }
  | { status: 'invalid'; message: string };

function isPlainJsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function formatChildPath(parentPath: string, key: string): string {
  return parentPath === 'root' ? key : `${parentPath}.${key}`;
}

function formatIndexPath(parentPath: string, index: number): string {
  return parentPath === 'root' ? `[${index}]` : `${parentPath}[${index}]`;
}

export function buildCustomJsonLdTemplate(
  type: AllowedCustomJsonLdType,
  ctx?: CustomJsonLdTemplateContext,
): Record<string, unknown> {
  const name = ctx?.title?.trim() || 'หัวข้อบทความ';
  const description = ctx?.excerpt?.trim() || 'คำอธิบายสั้น';
  const today = new Date().toISOString().slice(0, 10);

  if (type === 'VideoObject') {
    const thumbnailUrl = ctx?.coverImageUrl?.trim() || 'https://sopet.org/images/thumbnail.jpg';
    return {
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name,
      description,
      thumbnailUrl: [thumbnailUrl],
      uploadDate: today,
      embedUrl: 'https://www.youtube.com/embed/VIDEO_ID',
    };
  }

  if (type === 'ItemList') {
    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'รายการที่ 1',
          url: 'https://sopet.org/path-to-item-1',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'รายการที่ 2',
          url: 'https://sopet.org/path-to-item-2',
        },
      ],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    name,
    description,
    about: {
      '@type': 'MedicalCondition',
      name: 'ระบุโรคหรืออาการ',
    },
    reviewedBy: {
      '@type': 'Person',
      name: 'ระบุชื่อสัตวแพทย์ผู้ตรวจ',
    },
    lastReviewed: today,
    audience: {
      '@type': 'PeopleAudience',
      audienceType: 'เจ้าของสัตว์เลี้ยง',
    },
  };
}

export function insertCustomJsonLdTemplate(
  currentRaw: string,
  template: Record<string, unknown>,
): { ok: true; value: string } | { ok: false; error: string } {
  const trimmed = currentRaw.trim();
  if (!trimmed) {
    return { ok: true, value: JSON.stringify(template, null, 2) };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'กรุณาแก้ไข JSON เดิมให้ถูกต้องก่อนแทรกเทมเพลตเพิ่ม' };
  }

  if (isPlainJsonObject(parsed)) {
    return { ok: true, value: JSON.stringify([parsed, template], null, 2) };
  }

  if (Array.isArray(parsed)) {
    if (parsed.length >= MAX_BLOG_CUSTOM_JSON_LD_BLOCKS) {
      return {
        ok: false,
        error: `ใส่ schema เสริมได้สูงสุด ${MAX_BLOG_CUSTOM_JSON_LD_BLOCKS.toLocaleString('th-TH')} รายการ`,
      };
    }
    if (!parsed.every(isPlainJsonObject)) {
      return { ok: false, error: 'กรุณาแก้ไข JSON เดิมให้ถูกต้องก่อนแทรกเทมเพลตเพิ่ม' };
    }
    return { ok: true, value: JSON.stringify([...parsed, template], null, 2) };
  }

  return { ok: false, error: 'กรุณาแก้ไข JSON เดิมให้ถูกต้องก่อนแทรกเทมเพลตเพิ่ม' };
}

export function formatCustomJsonLdString(
  raw: string,
): { ok: true; value: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, value: '' };
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);
    return { ok: true, value: JSON.stringify(parsed, null, 2) };
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'ไวยากรณ์ไม่ถูกต้อง';
    return { ok: false, error: `รูปแบบ JSON-LD ไม่ถูกต้อง: ${reason}` };
  }
}

function findUnsafeOrForbiddenError(value: unknown, path: string, depth = 0): string | null {
  if (depth > MAX_BLOG_CUSTOM_JSON_LD_DEPTH) {
    return `โครงสร้าง JSON-LD ซ้อนกันลึกเกินกำหนด (สูงสุด ${MAX_BLOG_CUSTOM_JSON_LD_DEPTH.toLocaleString('th-TH')} ชั้น, พบที่ ${path})`;
  }

  if (typeof value === 'string') {
    if (UNSAFE_SCRIPT_PATTERN.test(value)) {
      return `ไม่อนุญาตให้มีแท็ก <script> หรือ <!-- ใน JSON-LD (พบที่ ${path})`;
    }
    if (UNSAFE_URL_SCHEME_PATTERN.test(value)) {
      return `ไม่อนุญาตให้ใช้ URL แบบ javascript:, vbscript: หรือ data: (พบที่ ${path})`;
    }
    const placeholder = findCustomJsonLdPlaceholder(value);
    if (placeholder) {
      return `กรุณาแก้ไขค่าตัวอย่าง "${placeholder}" ก่อนบันทึก (พบที่ ${path})`;
    }
    return null;
  }

  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      const error = findUnsafeOrForbiddenError(
        value[index],
        formatIndexPath(path, index),
        depth + 1,
      );
      if (error) {
        return error;
      }
    }
    return null;
  }

  if (!isPlainJsonObject(value)) {
    return null;
  }

  if (depth > 0) {
    const rawContext = value['@context'];
    const hasContext =
      rawContext !== undefined &&
      rawContext !== null &&
      !(typeof rawContext === 'string' && !rawContext.trim());
    if (
      hasContext &&
      (typeof rawContext !== 'string' || !ALLOWED_CONTEXTS.has(rawContext.trim()))
    ) {
      return `@context ใน JSON-LD ต้องเป็น "https://schema.org" (พบที่ ${formatChildPath(path, '@context')})`;
    }
  }

  const rawType = value['@type'];
  const nestedTypes =
    typeof rawType === 'string'
      ? [rawType]
      : Array.isArray(rawType)
        ? rawType.filter((entry): entry is string => typeof entry === 'string')
        : [];
  for (const entry of nestedTypes) {
    const trimmed = entry.trim();
    const normalized = normalizeSchemaTerm(trimmed);
    if (FORBIDDEN_NESTED_TYPES_LOWER.has(normalized)) {
      return `ไม่อนุญาตให้มี "${trimmed}" ใน schema (พบที่ ${formatChildPath(path, '@type')})`;
    }
    if (depth > 0 && BLOCKED_TYPES_BY_LOWER.has(normalized)) {
      return `ไม่อนุญาตให้ใช้ @type "${trimmed}" (${formatChildPath(path, '@type')}) เนื่องจากระบบสร้างให้อัตโนมัติอยู่แล้ว`;
    }
  }

  for (const [key, nestedValue] of Object.entries(value)) {
    const fieldPath = formatChildPath(path, key);
    if (FORBIDDEN_JSON_KEYS_LOWER.has(key.toLowerCase())) {
      return `ไม่อนุญาตให้ใช้คีย์ "${key}" ใน JSON-LD (พบที่ ${fieldPath})`;
    }
    if (BLOCKED_KEYS_LOWER.has(normalizeSchemaTerm(key))) {
      return `ไม่อนุญาตให้มี "${key}" ใน schema (พบที่ ${fieldPath})`;
    }
    const error = findUnsafeOrForbiddenError(nestedValue, fieldPath, depth + 1);
    if (error) {
      return error;
    }
  }

  return null;
}

function validateTopLevelObject(
  node: Record<string, unknown>,
  path: string,
): { ok: true; types: string[] } | { ok: false; message: string } {
  const rawType = node['@type'];
  let rawTypes: string[] | null = null;

  if (typeof rawType === 'string' && rawType.trim()) {
    rawTypes = [rawType.trim()];
  } else if (
    Array.isArray(rawType) &&
    rawType.length > 0 &&
    rawType.every((item) => typeof item === 'string' && item.trim())
  ) {
    rawTypes = rawType.map((item) => (item as string).trim());
  }

  if (!rawTypes) {
    return {
      ok: false,
      message: `กรุณาระบุ "@type" ใน JSON-LD (พบที่ ${path})`,
    };
  }

  const normalizedTypes: string[] = [];
  for (const type of rawTypes) {
    const normalized = normalizeSchemaTerm(type);
    if (BLOCKED_TYPES_BY_LOWER.has(normalized)) {
      return {
        ok: false,
        message: `ไม่อนุญาตให้ใช้ @type "${type}" (${path}) เนื่องจากระบบสร้างให้อัตโนมัติอยู่แล้ว`,
      };
    }
    const allowed = ALLOWED_TYPES_BY_LOWER.get(normalized);
    if (!allowed) {
      return {
        ok: false,
        message: `ไม่อนุญาตให้ใช้ @type "${type}" (${path}) (รองรับเฉพาะ: ${ALLOWED_BLOG_CUSTOM_JSON_LD_TYPES.join(', ')})`,
      };
    }
    normalizedTypes.push(allowed);
  }

  const rawContext = node['@context'];
  const hasContext =
    rawContext !== undefined &&
    rawContext !== null &&
    !(typeof rawContext === 'string' && !rawContext.trim());

  if (hasContext && (typeof rawContext !== 'string' || !ALLOWED_CONTEXTS.has(rawContext.trim()))) {
    return {
      ok: false,
      message: `@context ใน JSON-LD ต้องเป็น "https://schema.org" (พบที่ ${path})`,
    };
  }

  const nestedError = findUnsafeOrForbiddenError(node, path);
  if (nestedError) {
    return { ok: false, message: nestedError };
  }

  return { ok: true, types: normalizedTypes };
}

export function validateCustomJsonLdClient(raw: string): CustomJsonLdValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { status: 'empty' };
  }

  if (trimmed.length > MAX_BLOG_CUSTOM_JSON_LD_LENGTH) {
    return {
      status: 'invalid',
      message: `ข้อมูล JSON-LD ยาวเกินกำหนด (สูงสุด ${MAX_BLOG_CUSTOM_JSON_LD_LENGTH.toLocaleString('th-TH')} ตัวอักษร)`,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'ไวยากรณ์ไม่ถูกต้อง';
    return { status: 'invalid', message: `รูปแบบ JSON-LD ไม่ถูกต้อง: ${reason}` };
  }

  const items: Array<{ node: Record<string, unknown>; path: string }> = [];

  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      return {
        status: 'invalid',
        message: 'JSON-LD ต้องเป็น JSON object หรือ array ของ object (พบที่ root)',
      };
    }
    if (parsed.length > MAX_BLOG_CUSTOM_JSON_LD_BLOCKS) {
      return {
        status: 'invalid',
        message: `ใส่ schema เสริมได้สูงสุด ${MAX_BLOG_CUSTOM_JSON_LD_BLOCKS.toLocaleString('th-TH')} รายการ`,
      };
    }
    for (let index = 0; index < parsed.length; index += 1) {
      const item = parsed[index];
      const path = `[${index}]`;
      if (!isPlainJsonObject(item)) {
        return {
          status: 'invalid',
          message: `JSON-LD ต้องเป็น JSON object หรือ array ของ object (พบที่ ${path})`,
        };
      }
      items.push({ node: item, path });
    }
  } else if (isPlainJsonObject(parsed)) {
    items.push({ node: parsed, path: 'root' });
  } else {
    return {
      status: 'invalid',
      message: 'JSON-LD ต้องเป็น JSON object หรือ array ของ object (พบที่ root)',
    };
  }

  const detectedTypes: string[] = [];
  const seenTypes = new Set<string>();

  for (const { node, path } of items) {
    const result = validateTopLevelObject(node, path);
    if (!result.ok) {
      return { status: 'invalid', message: result.message };
    }
    for (const type of result.types) {
      if (!seenTypes.has(type)) {
        seenTypes.add(type);
        detectedTypes.push(type);
      }
    }
  }

  return { status: 'valid', types: detectedTypes };
}
