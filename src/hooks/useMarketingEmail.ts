'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCampaignFromTemplate,
  createMarketingSegment,
  createMarketingTemplate,
  deleteMarketingCampaign,
  deleteMarketingSegment,
  deleteMarketingTemplate,
  createMarketingCampaign,
  getMarketingEmailOverview,
  getMarketingCampaign,
  getMarketingCampaignStats,
  getMarketingSegment,
  getMarketingTemplate,
  listMarketingCampaignDeliveries,
  listMarketingCampaigns,
  listMarketingSegments,
  listMarketingTemplates,
  previewMarketingAudience,
  sendMarketingCampaign,
  updateMarketingCampaign,
  updateMarketingSegment,
  updateMarketingTemplate,
} from '@/lib/api/marketing-email';
import type {
  CreateMarketingEmailCampaignInput,
  CreateMarketingEmailSegmentInput,
  CreateMarketingEmailTemplateInput,
  PreviewMarketingAudienceInput,
  UpdateMarketingEmailCampaignInput,
  UpdateMarketingEmailSegmentInput,
  UpdateMarketingEmailTemplateInput,
} from '@/lib/graphql/generated/graphql';

const keys = {
  all: ['marketing-email'] as const,
  overview: () => [...keys.all, 'overview'] as const,
  campaigns: (page: number) => [...keys.all, 'campaigns', page] as const,
  campaign: (id: string) => [...keys.all, 'campaign', id] as const,
  stats: (id: string) => [...keys.all, 'stats', id] as const,
  templates: () => [...keys.all, 'templates'] as const,
  template: (id: string) => [...keys.all, 'template', id] as const,
  segments: () => [...keys.all, 'segments'] as const,
  segment: (id: string) => [...keys.all, 'segment', id] as const,
  deliveries: (campaignId: string, page: number) =>
    [...keys.all, 'deliveries', campaignId, page] as const,
};

export function useMarketingEmailOverview() {
  return useQuery({
    queryKey: keys.overview(),
    queryFn: getMarketingEmailOverview,
  });
}

export function useMarketingCampaigns(page: number) {
  return useQuery({
    queryKey: keys.campaigns(page),
    queryFn: () => listMarketingCampaigns(page, 20),
  });
}

export function useMarketingCampaign(id: string) {
  return useQuery({
    queryKey: keys.campaign(id),
    queryFn: () => getMarketingCampaign(id),
    enabled: Boolean(id),
  });
}

export function useMarketingCampaignStats(campaignId: string, enabled: boolean) {
  return useQuery({
    queryKey: keys.stats(campaignId),
    queryFn: () => getMarketingCampaignStats(campaignId),
    enabled,
  });
}

export function useCreateMarketingCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMarketingEmailCampaignInput) => createMarketingCampaign(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.overview() });
    },
  });
}

export function useUpdateMarketingCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMarketingEmailCampaignInput }) =>
      updateMarketingCampaign(id, input),
    onSuccess: (_d, { id }) => {
      qc.invalidateQueries({ queryKey: keys.campaign(id) });
      qc.invalidateQueries({ queryKey: keys.all });
    },
  });
}

export function useSendMarketingCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sendMarketingCampaign(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.overview() });
    },
  });
}

export function useDeleteMarketingCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMarketingCampaign(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: keys.overview() });
    },
  });
}

export function usePreviewMarketingAudience(
  input: PreviewMarketingAudienceInput | null,
  page: number,
) {
  return useQuery({
    queryKey: [...keys.all, 'preview', input, page],
    queryFn: () => previewMarketingAudience(input!, page, 10),
    enabled: Boolean(input),
  });
}

export function useMarketingTemplates() {
  return useQuery({ queryKey: keys.templates(), queryFn: listMarketingTemplates });
}

export function useMarketingSegments() {
  return useQuery({ queryKey: keys.segments(), queryFn: listMarketingSegments });
}

export function useCreateCampaignFromTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (templateId: string) => createCampaignFromTemplate(templateId),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useMarketingCampaignDeliveries(campaignId: string, page: number, enabled: boolean) {
  return useQuery({
    queryKey: keys.deliveries(campaignId, page),
    queryFn: () => listMarketingCampaignDeliveries(campaignId, page, 20),
    enabled: enabled && Boolean(campaignId),
  });
}

export function useMarketingSegment(id: string) {
  return useQuery({
    queryKey: keys.segment(id),
    queryFn: () => getMarketingSegment(id),
    enabled: Boolean(id),
  });
}

export function useMarketingTemplate(id: string) {
  return useQuery({
    queryKey: keys.template(id),
    queryFn: () => getMarketingTemplate(id),
    enabled: Boolean(id),
  });
}

export function useCreateMarketingTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMarketingEmailTemplateInput) => createMarketingTemplate(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.templates() }),
  });
}

export function useUpdateMarketingTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMarketingEmailTemplateInput }) =>
      updateMarketingTemplate(id, input),
    onSuccess: (_d, { id }) => {
      qc.invalidateQueries({ queryKey: keys.template(id) });
      qc.invalidateQueries({ queryKey: keys.templates() });
    },
  });
}

export function useDeleteMarketingTemplate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMarketingTemplate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.templates() }),
  });
}

export function useCreateMarketingSegment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMarketingEmailSegmentInput) => createMarketingSegment(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.segments() }),
  });
}

export function useUpdateMarketingSegment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateMarketingEmailSegmentInput }) =>
      updateMarketingSegment(id, input),
    onSuccess: (_d, { id }) => {
      qc.invalidateQueries({ queryKey: keys.segment(id) });
      qc.invalidateQueries({ queryKey: keys.segments() });
    },
  });
}

export function useDeleteMarketingSegment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMarketingSegment(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.segments() }),
  });
}
