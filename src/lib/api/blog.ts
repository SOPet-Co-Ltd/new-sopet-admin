import { executeMutation, executeQuery } from '@/lib/graphql/client';
import {
  AdminBlogPostDocument,
  AdminBlogPostsConnectionDocument,
  AdminBlogPostsDocument,
  CreateBlogPostDocument,
  DeleteBlogPostDocument,
  UpdateBlogPostDocument,
  type AdminBlogPostQuery,
  type AdminBlogPostsConnectionQuery,
  type AdminBlogPostsQuery,
  type CreateBlogPostInput,
  type CreateBlogPostMutation,
  type DeleteBlogPostMutation,
  type UpdateBlogPostInput,
  type UpdateBlogPostMutation,
} from '@/lib/graphql/generated/graphql';

export type BlogPost = AdminBlogPostsQuery['adminBlogPosts'][number];

export type { CreateBlogPostInput, UpdateBlogPostInput };

export function getAdminBlogPosts(): Promise<BlogPost[]> {
  return executeQuery<AdminBlogPostsQuery>(AdminBlogPostsDocument).then(
    (data) => data.adminBlogPosts,
  );
}

export type AdminBlogPostsPage = AdminBlogPostsConnectionQuery['adminBlogPostsConnection'];

export function getAdminBlogPostsPage(input: {
  page: number;
  limit: number;
}): Promise<AdminBlogPostsPage> {
  return executeQuery<AdminBlogPostsConnectionQuery>(AdminBlogPostsConnectionDocument, {
    input,
  }).then((data) => data.adminBlogPostsConnection);
}

export function getAdminBlogPost(id: string): Promise<BlogPost | null> {
  return executeQuery<AdminBlogPostQuery>(AdminBlogPostDocument, { id }).then(
    (data) => data.adminBlogPost ?? null,
  );
}

export function createBlogPost(input: CreateBlogPostInput): Promise<BlogPost> {
  return executeMutation<CreateBlogPostMutation>(CreateBlogPostDocument, { input }).then(
    (data) => data.createBlogPost,
  );
}

export function updateBlogPost(id: string, input: UpdateBlogPostInput): Promise<BlogPost> {
  return executeMutation<UpdateBlogPostMutation>(UpdateBlogPostDocument, { id, input }).then(
    (data) => data.updateBlogPost,
  );
}

export function deleteBlogPost(id: string): Promise<boolean> {
  return executeMutation<DeleteBlogPostMutation>(DeleteBlogPostDocument, { id }).then(
    (data) => data.deleteBlogPost,
  );
}
