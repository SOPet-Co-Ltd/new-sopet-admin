import { describe, expect, it } from 'vitest';
import {
  MAX_BLOG_CUSTOM_JSON_LD_BLOCKS,
  buildCustomJsonLdTemplate,
  formatCustomJsonLdString,
  insertCustomJsonLdTemplate,
  validateCustomJsonLdClient,
} from './blog-json-ld';

describe('blog-json-ld helpers', () => {
  it('builds templates using real article metadata', () => {
    const video = buildCustomJsonLdTemplate('VideoObject', {
      title: 'วิธีดูแลสุนัข',
      excerpt: 'คู่มือสั้น',
      coverImageUrl: 'https://cdn.sopet.org/blog/cover.webp',
    });
    expect(video['@type']).toBe('VideoObject');
    expect(video.name).toBe('วิธีดูแลสุนัข');
    expect(video.description).toBe('คู่มือสั้น');
    expect(video.thumbnailUrl).toEqual(['https://cdn.sopet.org/blog/cover.webp']);

    const itemList = buildCustomJsonLdTemplate('ItemList', { title: 'รายการแนะนำ' });
    expect(itemList['@type']).toBe('ItemList');
    expect(itemList.name).toBe('รายการแนะนำ');

    const medical = buildCustomJsonLdTemplate('MedicalWebPage', {
      title: 'คำแนะนำทางการแพทย์',
      excerpt: 'โดยสัตวแพทย์',
    });
    expect(medical['@type']).toBe('MedicalWebPage');
    expect(medical.name).toBe('คำแนะนำทางการแพทย์');
  });

  it('inserts first template as object and appends subsequent ones as array', () => {
    const video = buildCustomJsonLdTemplate('VideoObject', { title: 'Clip' });
    const first = insertCustomJsonLdTemplate('', video);
    expect(first.ok).toBe(true);
    if (!first.ok) return;
    expect(JSON.parse(first.value)).toEqual(video);

    const itemList = buildCustomJsonLdTemplate('ItemList', { title: 'List' });
    const second = insertCustomJsonLdTemplate(first.value, itemList);
    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(JSON.parse(second.value)).toEqual([video, itemList]);
  });

  it('refuses to append beyond max blocks or onto invalid JSON', () => {
    const full = Array.from({ length: MAX_BLOG_CUSTOM_JSON_LD_BLOCKS }, (_, i) => ({
      '@type': 'VideoObject',
      name: `V${i + 1}`,
    }));
    const overflow = insertCustomJsonLdTemplate(
      JSON.stringify(full),
      buildCustomJsonLdTemplate('ItemList'),
    );
    expect(overflow.ok).toBe(false);

    const invalid = insertCustomJsonLdTemplate('{bad', buildCustomJsonLdTemplate('VideoObject'));
    expect(invalid.ok).toBe(false);
  });

  it('formats valid JSON and reports error on invalid JSON', () => {
    const formatted = formatCustomJsonLdString('{"@type":"VideoObject","name":"A"}');
    expect(formatted).toEqual({
      ok: true,
      value: '{\n  "@type": "VideoObject",\n  "name": "A"\n}',
    });

    const bad = formatCustomJsonLdString('{bad');
    expect(bad.ok).toBe(false);
  });

  it('validates allowed types and catches syntax, system, forbidden, and unsafe inputs', () => {
    expect(validateCustomJsonLdClient('')).toEqual({ status: 'empty' });

    expect(
      validateCustomJsonLdClient(
        JSON.stringify([
          { '@type': 'VideoObject', name: 'Clip' },
          { '@type': 'ItemList', itemListElement: [] },
        ]),
      ),
    ).toEqual({ status: 'valid', types: ['VideoObject', 'ItemList'] });

    expect(validateCustomJsonLdClient('{bad').status).toBe('invalid');

    const systemType = validateCustomJsonLdClient(JSON.stringify({ '@type': 'BlogPosting' }));
    expect(systemType.status).toBe('invalid');
    if (systemType.status === 'invalid') {
      expect(systemType.message).toContain('BlogPosting');
    }

    const unsupported = validateCustomJsonLdClient(JSON.stringify({ '@type': 'Product' }));
    expect(unsupported.status).toBe('invalid');

    const review = validateCustomJsonLdClient(
      JSON.stringify({ '@type': 'VideoObject', nested: { review: { author: 'A' } } }),
    );
    expect(review.status).toBe('invalid');
    if (review.status === 'invalid') {
      expect(review.message).toContain('nested.review');
    }

    const unsafeUrl = validateCustomJsonLdClient(
      JSON.stringify({ '@type': 'VideoObject', contentUrl: 'javascript:alert(1)' }),
    );
    expect(unsafeUrl.status).toBe('invalid');

    const scriptTag = validateCustomJsonLdClient(
      JSON.stringify({ '@type': 'VideoObject', name: 'x</script>' }),
    );
    expect(scriptTag.status).toBe('invalid');

    const badContext = validateCustomJsonLdClient(
      JSON.stringify({ '@context': 'https://evil.example', '@type': 'VideoObject' }),
    );
    expect(badContext.status).toBe('invalid');

    const tooMany = validateCustomJsonLdClient(
      JSON.stringify(
        Array.from({ length: MAX_BLOG_CUSTOM_JSON_LD_BLOCKS + 1 }, () => ({
          '@type': 'VideoObject',
        })),
      ),
    );
    expect(tooMany.status).toBe('invalid');
  });
});
