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
    expect(video.embedUrl).toBe('https://www.youtube.com/embed/VIDEO_ID');
    expect(video.contentUrl).toBeUndefined();

    const videoDefaultThumb = buildCustomJsonLdTemplate('VideoObject');
    expect(videoDefaultThumb.thumbnailUrl).toEqual(['https://sopet.org/images/thumbnail.jpg']);

    const itemList = buildCustomJsonLdTemplate('ItemList', { title: 'รายการแนะนำ' });
    expect(itemList['@type']).toBe('ItemList');
    expect(itemList.name).toBe('รายการแนะนำ');
    expect(itemList.itemListElement).toEqual([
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
    ]);

    const medical = buildCustomJsonLdTemplate('MedicalWebPage', {
      title: 'คำแนะนำทางการแพทย์',
      excerpt: 'โดยสัตวแพทย์',
    });
    expect(medical['@type']).toBe('MedicalWebPage');
    expect(medical.name).toBe('คำแนะนำทางการแพทย์');
    expect(medical.reviewedBy).toEqual({
      '@type': 'Person',
      name: 'ระบุชื่อสัตวแพทย์ผู้ตรวจ',
    });
    expect(medical.lastReviewed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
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

  it('rejects freshly generated templates until placeholders are replaced', () => {
    const video = buildCustomJsonLdTemplate('VideoObject', {
      title: 'วิธีดูแลสุนัข',
      excerpt: 'คู่มือสั้น',
      coverImageUrl: 'https://cdn.sopet.org/blog/cover.webp',
    });
    const videoResult = validateCustomJsonLdClient(JSON.stringify(video));
    expect(videoResult.status).toBe('invalid');
    if (videoResult.status === 'invalid') {
      expect(videoResult.message).toContain('VIDEO_ID');
    }
    expect(
      validateCustomJsonLdClient(
        JSON.stringify({ ...video, embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ' }),
      ),
    ).toEqual({ status: 'valid', types: ['VideoObject'] });

    const itemList = buildCustomJsonLdTemplate('ItemList', { title: 'รายการแนะนำ' });
    const itemListResult = validateCustomJsonLdClient(JSON.stringify(itemList));
    expect(itemListResult.status).toBe('invalid');
    if (itemListResult.status === 'invalid') {
      expect(itemListResult.message).toContain('path-to-item-1');
    }
    expect(
      validateCustomJsonLdClient(
        JSON.stringify({
          ...itemList,
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'สินค้า 1',
              url: 'https://sopet.org/products/dog-food',
            },
          ],
        }),
      ),
    ).toEqual({ status: 'valid', types: ['ItemList'] });

    const medical = buildCustomJsonLdTemplate('MedicalWebPage', {
      title: 'คำแนะนำทางการแพทย์',
      excerpt: 'โดยสัตวแพทย์',
    });
    const medicalResult = validateCustomJsonLdClient(JSON.stringify(medical));
    expect(medicalResult.status).toBe('invalid');
    if (medicalResult.status === 'invalid') {
      expect(medicalResult.message).toContain('ระบุโรคหรืออาการ');
    }
    const medicalOnlyReviewerLeft = validateCustomJsonLdClient(
      JSON.stringify({
        ...medical,
        about: { '@type': 'MedicalCondition', name: 'โรคผิวหนังในสุนัข' },
      }),
    );
    expect(medicalOnlyReviewerLeft.status).toBe('invalid');
    if (medicalOnlyReviewerLeft.status === 'invalid') {
      expect(medicalOnlyReviewerLeft.message).toContain('ระบุชื่อสัตวแพทย์ผู้ตรวจ');
    }
    expect(
      validateCustomJsonLdClient(
        JSON.stringify({
          ...medical,
          about: { '@type': 'MedicalCondition', name: 'โรคผิวหนังในสุนัข' },
          reviewedBy: { '@type': 'Person', name: 'น.สพ. สมชาย ใจดี' },
        }),
      ),
    ).toEqual({ status: 'valid', types: ['MedicalWebPage'] });
  });

  it('rejects nested disallowed types, schema.org-prefixed forbidden terms, and invalid nested @context', () => {
    const hasPartFaq = validateCustomJsonLdClient(
      JSON.stringify({
        '@type': 'MedicalWebPage',
        hasPart: { '@type': 'FAQPage', mainEntity: [] },
      }),
    );
    expect(hasPartFaq.status).toBe('invalid');
    if (hasPartFaq.status === 'invalid') {
      expect(hasPartFaq.message).toContain('FAQPage');
      expect(hasPartFaq.message).toContain('hasPart.@type');
    }

    const graphFaq = validateCustomJsonLdClient(
      JSON.stringify({
        '@type': 'MedicalWebPage',
        '@graph': [{ '@type': 'https://schema.org/FAQPage', mainEntity: [] }],
      }),
    );
    expect(graphFaq.status).toBe('invalid');
    if (graphFaq.status === 'invalid') {
      expect(graphFaq.message).toContain('@graph[0].@type');
    }

    const prefixedAggregateRating = validateCustomJsonLdClient(
      JSON.stringify({
        '@type': 'VideoObject',
        'https://schema.org/aggregateRating': { ratingValue: 5 },
      }),
    );
    expect(prefixedAggregateRating.status).toBe('invalid');
    if (prefixedAggregateRating.status === 'invalid') {
      expect(prefixedAggregateRating.message).toContain('https://schema.org/aggregateRating');
    }

    const prefixedReview = validateCustomJsonLdClient(
      JSON.stringify({
        '@type': 'VideoObject',
        'schema:review': { author: 'A' },
      }),
    );
    expect(prefixedReview.status).toBe('invalid');
    if (prefixedReview.status === 'invalid') {
      expect(prefixedReview.message).toContain('schema:review');
    }

    const invalidNestedContext = validateCustomJsonLdClient(
      JSON.stringify({
        '@type': 'MedicalWebPage',
        hasPart: { '@context': { x: 'https://schema.org/' }, '@type': 'Thing' },
      }),
    );
    expect(invalidNestedContext.status).toBe('invalid');
    if (invalidNestedContext.status === 'invalid') {
      expect(invalidNestedContext.message).toContain('hasPart.@context');
    }
  });
});
