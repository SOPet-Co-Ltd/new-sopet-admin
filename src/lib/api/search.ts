import { executeMutation, executeQuery } from '@/lib/graphql/client';
import {
  SEARCH_RANKING_WEIGHTS_QUERY,
  UPDATE_SEARCH_RANKING_WEIGHTS,
  SEARCH_SYNONYMS_QUERY,
  CREATE_SEARCH_SYNONYM,
  UPDATE_SEARCH_SYNONYM,
  DELETE_SEARCH_SYNONYM,
  SEARCH_KEYWORD_RULES_QUERY,
  CREATE_SEARCH_KEYWORD_RULE,
  UPDATE_SEARCH_KEYWORD_RULE,
  DELETE_SEARCH_KEYWORD_RULE,
  ADMIN_PRODUCT_SEARCH_KEYWORD_LOOKUP_QUERY,
  UPDATE_PRODUCT_SEARCH_KEYWORDS,
  REAPPLY_SEARCH_KEYWORDS,
  SEARCH_ANALYTICS_SUMMARY_QUERY,
  SEARCH_ANALYTICS_TOP_QUERIES_QUERY,
  SEARCH_ANALYTICS_ZERO_RESULT_QUERIES_QUERY,
  SEARCH_ANALYTICS_SUGGESTION_CTR_QUERY,
  EXPORT_SEARCH_ANALYTICS_CSV_QUERY,
  RESET_SEARCH_ANALYTICS,
} from '@/lib/graphql/documents';
import type {
  SearchRankingWeightsQuery,
  UpdateSearchRankingWeightsInput,
  UpdateSearchRankingWeightsMutation,
  SearchSynonymsQuery,
  CreateSearchSynonymInput,
  CreateSearchSynonymMutation,
  UpdateSearchSynonymInput,
  UpdateSearchSynonymMutation,
  SearchAnalyticsSummaryQuery,
  SearchAnalyticsTopQueriesQuery,
  SearchAnalyticsZeroResultQueriesQuery,
  SearchAnalyticsSuggestionCtrQuery,
  ExportSearchAnalyticsCsvQuery,
  ResetSearchAnalyticsMutation,
  SearchKeywordRulesQuery,
  CreateSearchKeywordRuleMutation,
  CreateSearchKeywordRuleInput,
  UpdateSearchKeywordRuleMutation,
  UpdateSearchKeywordRuleInput,
  DeleteSearchKeywordRuleMutation,
  AdminProductSearchKeywordLookupQuery,
  UpdateProductSearchKeywordsMutation,
  ReapplySearchKeywordsMutation,
} from '@/lib/graphql/generated/graphql';

export type SearchRankingWeights = SearchRankingWeightsQuery['searchRankingWeights'];
export type SearchSynonym = SearchSynonymsQuery['searchSynonyms'][number];

export function getSearchRankingWeights(): Promise<SearchRankingWeights> {
  return executeQuery<SearchRankingWeightsQuery>(SEARCH_RANKING_WEIGHTS_QUERY).then(
    (data) => data.searchRankingWeights,
  );
}

export function updateSearchRankingWeights(
  input: UpdateSearchRankingWeightsInput,
): Promise<SearchRankingWeights> {
  return executeMutation<UpdateSearchRankingWeightsMutation>(UPDATE_SEARCH_RANKING_WEIGHTS, {
    input,
  }).then((data) => data.updateSearchRankingWeights);
}

export function getSearchSynonyms(): Promise<SearchSynonym[]> {
  return executeQuery<SearchSynonymsQuery>(SEARCH_SYNONYMS_QUERY).then(
    (data) => data.searchSynonyms,
  );
}

export function createSearchSynonym(input: CreateSearchSynonymInput): Promise<SearchSynonym> {
  return executeMutation<CreateSearchSynonymMutation>(CREATE_SEARCH_SYNONYM, { input }).then(
    (data) => data.createSearchSynonym,
  );
}

export function updateSearchSynonym(
  id: string,
  input: UpdateSearchSynonymInput,
): Promise<SearchSynonym> {
  return executeMutation<UpdateSearchSynonymMutation>(UPDATE_SEARCH_SYNONYM, { id, input }).then(
    (data) => data.updateSearchSynonym,
  );
}

export function deleteSearchSynonym(id: string): Promise<boolean> {
  return executeMutation<{ deleteSearchSynonym: boolean }>(DELETE_SEARCH_SYNONYM, { id }).then(
    (data) => data.deleteSearchSynonym,
  );
}

export type SearchAnalyticsSummary = SearchAnalyticsSummaryQuery['searchAnalyticsSummary'];
export type SearchAnalyticsQueryRow =
  SearchAnalyticsTopQueriesQuery['searchAnalyticsTopQueries'][number];
export type SearchSuggestionCtrRow =
  SearchAnalyticsSuggestionCtrQuery['searchAnalyticsSuggestionCtr'][number];

export function getSearchAnalyticsSummary(
  fromDate?: string,
  toDate?: string,
): Promise<SearchAnalyticsSummary> {
  return executeQuery<SearchAnalyticsSummaryQuery>(SEARCH_ANALYTICS_SUMMARY_QUERY, {
    fromDate,
    toDate,
  }).then((data) => data.searchAnalyticsSummary);
}

export function getSearchAnalyticsTopQueries(
  fromDate?: string,
  toDate?: string,
  limit = 50,
): Promise<SearchAnalyticsQueryRow[]> {
  return executeQuery<SearchAnalyticsTopQueriesQuery>(SEARCH_ANALYTICS_TOP_QUERIES_QUERY, {
    fromDate,
    toDate,
    limit,
  }).then((data) => data.searchAnalyticsTopQueries);
}

export function getSearchAnalyticsZeroResultQueries(
  fromDate?: string,
  toDate?: string,
  limit = 50,
): Promise<SearchAnalyticsQueryRow[]> {
  return executeQuery<SearchAnalyticsZeroResultQueriesQuery>(
    SEARCH_ANALYTICS_ZERO_RESULT_QUERIES_QUERY,
    { fromDate, toDate, limit },
  ).then((data) => data.searchAnalyticsZeroResultQueries);
}

export function getSearchAnalyticsSuggestionCtr(
  fromDate?: string,
  toDate?: string,
): Promise<SearchSuggestionCtrRow[]> {
  return executeQuery<SearchAnalyticsSuggestionCtrQuery>(SEARCH_ANALYTICS_SUGGESTION_CTR_QUERY, {
    fromDate,
    toDate,
  }).then((data) => data.searchAnalyticsSuggestionCtr);
}

export function exportSearchAnalyticsCsv(fromDate?: string, toDate?: string): Promise<string> {
  return executeQuery<ExportSearchAnalyticsCsvQuery>(EXPORT_SEARCH_ANALYTICS_CSV_QUERY, {
    fromDate,
    toDate,
  }).then((data) => data.exportSearchAnalyticsCsv);
}

export function resetSearchAnalytics(): Promise<boolean> {
  return executeMutation<ResetSearchAnalyticsMutation>(RESET_SEARCH_ANALYTICS).then(
    (data) => data.resetSearchAnalytics,
  );
}

export type SearchKeywordRule = SearchKeywordRulesQuery['searchKeywordRules'][number];
export type ProductSearchKeywordsRow =
  AdminProductSearchKeywordLookupQuery['adminProductSearchKeywordLookup'][number];

export function getSearchKeywordRules(): Promise<SearchKeywordRule[]> {
  return executeQuery<SearchKeywordRulesQuery>(SEARCH_KEYWORD_RULES_QUERY).then(
    (data) => data.searchKeywordRules,
  );
}

export function createSearchKeywordRule(
  input: CreateSearchKeywordRuleInput,
): Promise<SearchKeywordRule> {
  return executeMutation<CreateSearchKeywordRuleMutation>(CREATE_SEARCH_KEYWORD_RULE, {
    input,
  }).then((data) => data.createSearchKeywordRule);
}

export function updateSearchKeywordRule(
  id: string,
  input: UpdateSearchKeywordRuleInput,
): Promise<SearchKeywordRule> {
  return executeMutation<UpdateSearchKeywordRuleMutation>(UPDATE_SEARCH_KEYWORD_RULE, {
    id,
    input,
  }).then((data) => data.updateSearchKeywordRule);
}

export function deleteSearchKeywordRule(id: string): Promise<boolean> {
  return executeMutation<DeleteSearchKeywordRuleMutation>(DELETE_SEARCH_KEYWORD_RULE, {
    id,
  }).then((data) => data.deleteSearchKeywordRule);
}

export function lookupProductsForSearchKeywords(
  query: string,
  limit?: number,
): Promise<ProductSearchKeywordsRow[]> {
  return executeQuery<AdminProductSearchKeywordLookupQuery>(
    ADMIN_PRODUCT_SEARCH_KEYWORD_LOOKUP_QUERY,
    { query, limit },
  ).then((data) => data.adminProductSearchKeywordLookup);
}

export function updateProductSearchKeywords(
  productId: string,
  keywords: string[],
): Promise<ProductSearchKeywordsRow> {
  return executeMutation<UpdateProductSearchKeywordsMutation>(UPDATE_PRODUCT_SEARCH_KEYWORDS, {
    productId,
    keywords,
  }).then((data) => data.updateProductSearchKeywords);
}

export function reapplySearchKeywords(): Promise<{ updated: number }> {
  return executeMutation<ReapplySearchKeywordsMutation>(REAPPLY_SEARCH_KEYWORDS).then(
    (data) => data.reapplySearchKeywords,
  );
}
