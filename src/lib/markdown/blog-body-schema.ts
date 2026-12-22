import {
  BlockNoteSchema,
  defaultBlockSpecs,
  defaultInlineContentSpecs,
  defaultStyleSpecs,
} from '@blocknote/core';

export const blogBodySchema = BlockNoteSchema.create({
  blockSpecs: {
    paragraph: defaultBlockSpecs.paragraph,
    heading: defaultBlockSpecs.heading,
    bulletListItem: defaultBlockSpecs.bulletListItem,
    numberedListItem: defaultBlockSpecs.numberedListItem,
    quote: defaultBlockSpecs.quote,
    codeBlock: defaultBlockSpecs.codeBlock,
    divider: defaultBlockSpecs.divider,
    image: defaultBlockSpecs.image,
  },
  inlineContentSpecs: defaultInlineContentSpecs,
  styleSpecs: defaultStyleSpecs,
});

export type BlogBodyEditorType = typeof blogBodySchema.BlockNoteEditor;

export const BLOG_BODY_SLASH_KEYS = new Set([
  'heading_2',
  'heading_3',
  'paragraph',
  'bullet_list',
  'numbered_list',
  'quote',
  'code_block',
  'divider',
  'image',
]);

export const MAX_BLOG_BODY_IMAGES = 20;

export const BLOG_BODY_IMAGE_LIMIT_MESSAGE = `สามารถเพิ่มรูปในเนื้อหาได้สูงสุด ${MAX_BLOG_BODY_IMAGES} รูป`;
