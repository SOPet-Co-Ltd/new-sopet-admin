'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createBlogPost,
  deleteBlogPost,
  getAdminBlogPost,
  getAdminBlogPosts,
  getAdminBlogPostsPage,
  updateBlogPost,
  type CreateBlogPostInput,
  type UpdateBlogPostInput,
} from '@/lib/api/blog';
import { queryKeys } from '@/lib/react-query/keys';

export function useAdminBlogPosts() {
  return useQuery({
    queryKey: queryKeys.blog.posts(),
    queryFn: getAdminBlogPosts,
  });
}

export function useAdminBlogPostsPage(params: { page: number; limit: number }) {
  return useQuery({
    queryKey: queryKeys.blog.postsPage(params),
    queryFn: () => getAdminBlogPostsPage(params),
  });
}

export function useAdminBlogPost(id: string) {
  return useQuery({
    queryKey: queryKeys.blog.post(id),
    queryFn: () => getAdminBlogPost(id),
    enabled: Boolean(id),
  });
}

export function useCreateBlogPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBlogPostInput) => createBlogPost(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.blog.all });
    },
  });
}

export function useUpdateBlogPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateBlogPostInput }) =>
      updateBlogPost(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.blog.all });
    },
  });
}

export function useDeleteBlogPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteBlogPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.blog.all });
    },
  });
}
