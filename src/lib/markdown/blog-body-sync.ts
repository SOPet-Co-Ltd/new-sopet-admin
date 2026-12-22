import { countImageBlocks } from '@/lib/markdown/product-description-sync';
import { BLOG_BODY_IMAGE_LIMIT_MESSAGE, MAX_BLOG_BODY_IMAGES } from './blog-body-schema';

type ImageLikeBlock = {
  type: string;
  props?: Record<string, unknown>;
};

export function assertBlogBodyImageLimit(blocks: ReadonlyArray<ImageLikeBlock>): void {
  if (countImageBlocks(blocks) >= MAX_BLOG_BODY_IMAGES) {
    throw new Error(BLOG_BODY_IMAGE_LIMIT_MESSAGE);
  }
}
