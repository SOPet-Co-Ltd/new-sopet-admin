import { executeMutation, executeQuery } from '@/lib/graphql/client';
import {
  CreateMarketingCampaignFromTemplateDocument,
  CreateMarketingEmailSegmentDocument,
  CreateMarketingEmailTemplateDocument,
  DeleteMarketingEmailCampaignDocument,
  DeleteMarketingEmailSegmentDocument,
  DeleteMarketingEmailTemplateDocument,
  CreateMarketingEmailCampaignDocument,
  MarketingEmailOverviewDocument,
  MarketingEmailCampaignDeliveriesDocument,
  MarketingEmailCampaignDocument,
  MarketingEmailCampaignsDocument,
  MarketingEmailCampaignStatsDocument,
  MarketingEmailSegmentDocument,
  MarketingEmailSegmentsDocument,
  MarketingEmailTemplateDocument,
  MarketingEmailTemplatesDocument,
  PreviewMarketingEmailAudienceDocument,
  SendMarketingEmailCampaignDocument,
  UpdateMarketingEmailCampaignDocument,
  UpdateMarketingEmailSegmentDocument,
  UpdateMarketingEmailTemplateDocument,
  type CreateMarketingEmailCampaignInput,
  type CreateMarketingEmailCampaignMutation,
  type CreateMarketingEmailSegmentInput,
  type CreateMarketingEmailSegmentMutation,
  type CreateMarketingEmailTemplateInput,
  type CreateMarketingEmailTemplateMutation,
  type CreateMarketingCampaignFromTemplateMutation,
  type DeleteMarketingEmailCampaignMutation,
  type DeleteMarketingEmailSegmentMutation,
  type DeleteMarketingEmailTemplateMutation,
  type MarketingEmailOverviewQuery,
  type MarketingEmailCampaignDeliveriesQuery,
  type MarketingEmailCampaignQuery,
  type MarketingEmailCampaignsQuery,
  type MarketingEmailCampaignStatsQuery,
  type MarketingEmailSegmentQuery,
  type MarketingEmailSegmentsQuery,
  type MarketingEmailTemplateQuery,
  type MarketingEmailTemplatesQuery,
  type PreviewMarketingAudienceInput,
  type PreviewMarketingEmailAudienceQuery,
  type SendMarketingEmailCampaignMutation,
  type UpdateMarketingEmailCampaignInput,
  type UpdateMarketingEmailCampaignMutation,
  type UpdateMarketingEmailSegmentInput,
  type UpdateMarketingEmailSegmentMutation,
  type UpdateMarketingEmailTemplateInput,
  type UpdateMarketingEmailTemplateMutation,
} from '@/lib/graphql/generated/graphql';

export type MarketingCampaignListItem =
  MarketingEmailCampaignsQuery['marketingEmailCampaigns']['items'][number];

export function getMarketingEmailOverview() {
  return executeQuery<MarketingEmailOverviewQuery>(MarketingEmailOverviewDocument).then(
    (d) => d.marketingEmailOverview,
  );
}

export function listMarketingCampaigns(page: number, limit: number) {
  return executeQuery<MarketingEmailCampaignsQuery>(MarketingEmailCampaignsDocument, {
    page,
    limit,
  }).then((d) => d.marketingEmailCampaigns);
}

export function getMarketingCampaign(id: string) {
  return executeQuery<MarketingEmailCampaignQuery>(MarketingEmailCampaignDocument, { id }).then(
    (d) => d.marketingEmailCampaign,
  );
}

export function previewMarketingAudience(
  input: PreviewMarketingAudienceInput,
  page: number,
  limit: number,
) {
  return executeQuery<PreviewMarketingEmailAudienceQuery>(PreviewMarketingEmailAudienceDocument, {
    input,
    page,
    limit,
  }).then((d) => d.previewMarketingEmailAudience);
}

export function createMarketingCampaign(input: CreateMarketingEmailCampaignInput) {
  return executeMutation<CreateMarketingEmailCampaignMutation>(
    CreateMarketingEmailCampaignDocument,
    { input },
  ).then((d) => d.createMarketingEmailCampaign);
}

export function updateMarketingCampaign(id: string, input: UpdateMarketingEmailCampaignInput) {
  return executeMutation<UpdateMarketingEmailCampaignMutation>(
    UpdateMarketingEmailCampaignDocument,
    { id, input },
  ).then((d) => d.updateMarketingEmailCampaign);
}

export function sendMarketingCampaign(id: string) {
  return executeMutation<SendMarketingEmailCampaignMutation>(SendMarketingEmailCampaignDocument, {
    id,
  }).then((d) => d.sendMarketingEmailCampaign);
}

export function deleteMarketingCampaign(id: string) {
  return executeMutation<DeleteMarketingEmailCampaignMutation>(
    DeleteMarketingEmailCampaignDocument,
    { id },
  ).then((d) => d.deleteMarketingEmailCampaign);
}

export function listMarketingTemplates() {
  return executeQuery<MarketingEmailTemplatesQuery>(MarketingEmailTemplatesDocument).then(
    (d) => d.marketingEmailTemplates,
  );
}

export function listMarketingSegments() {
  return executeQuery<MarketingEmailSegmentsQuery>(MarketingEmailSegmentsDocument).then(
    (d) => d.marketingEmailSegments,
  );
}

export function createCampaignFromTemplate(templateId: string) {
  return executeMutation<CreateMarketingCampaignFromTemplateMutation>(
    CreateMarketingCampaignFromTemplateDocument,
    { templateId },
  ).then((d) => d.createMarketingCampaignFromTemplate);
}

export function getMarketingCampaignStats(campaignId: string) {
  return executeQuery<MarketingEmailCampaignStatsQuery>(MarketingEmailCampaignStatsDocument, {
    campaignId,
  }).then((d) => d.marketingEmailCampaignStats);
}

export function listMarketingCampaignDeliveries(campaignId: string, page: number, limit: number) {
  return executeQuery<MarketingEmailCampaignDeliveriesQuery>(
    MarketingEmailCampaignDeliveriesDocument,
    { campaignId, page, limit },
  ).then((d) => d.marketingEmailCampaignDeliveries);
}

export function getMarketingSegment(id: string) {
  return executeQuery<MarketingEmailSegmentQuery>(MarketingEmailSegmentDocument, { id }).then(
    (d) => d.marketingEmailSegment,
  );
}

export function getMarketingTemplate(id: string) {
  return executeQuery<MarketingEmailTemplateQuery>(MarketingEmailTemplateDocument, { id }).then(
    (d) => d.marketingEmailTemplate,
  );
}

export function createMarketingTemplate(input: CreateMarketingEmailTemplateInput) {
  return executeMutation<CreateMarketingEmailTemplateMutation>(
    CreateMarketingEmailTemplateDocument,
    { input },
  ).then((d) => d.createMarketingEmailTemplate);
}

export function updateMarketingTemplate(id: string, input: UpdateMarketingEmailTemplateInput) {
  return executeMutation<UpdateMarketingEmailTemplateMutation>(
    UpdateMarketingEmailTemplateDocument,
    { id, input },
  ).then((d) => d.updateMarketingEmailTemplate);
}

export function deleteMarketingTemplate(id: string) {
  return executeMutation<DeleteMarketingEmailTemplateMutation>(
    DeleteMarketingEmailTemplateDocument,
    { id },
  ).then((d) => d.deleteMarketingEmailTemplate);
}

export function createMarketingSegment(input: CreateMarketingEmailSegmentInput) {
  return executeMutation<CreateMarketingEmailSegmentMutation>(CreateMarketingEmailSegmentDocument, {
    input,
  }).then((d) => d.createMarketingEmailSegment);
}

export function updateMarketingSegment(id: string, input: UpdateMarketingEmailSegmentInput) {
  return executeMutation<UpdateMarketingEmailSegmentMutation>(UpdateMarketingEmailSegmentDocument, {
    id,
    input,
  }).then((d) => d.updateMarketingEmailSegment);
}

export function deleteMarketingSegment(id: string) {
  return executeMutation<DeleteMarketingEmailSegmentMutation>(DeleteMarketingEmailSegmentDocument, {
    id,
  }).then((d) => d.deleteMarketingEmailSegment);
}
