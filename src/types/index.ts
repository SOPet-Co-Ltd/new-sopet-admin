export type {
  ApiSuccess,
  ApiErrorEnvelope,
  ApiEnvelope,
  ApiMeta,
  Pagination,
  Paginated,
} from './api';

export type UserRole = 'admin' | 'admin_staff' | 'marketing' | 'vendor';

export type PortalType = 'admin' | 'vendor';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole | string;
  storeId?: string;
  profilePhotoUrl?: string | null;
  emailVerified?: boolean;
  availablePortals?: PortalType[];
}

export type StoreStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface Store {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  bannerUrl?: string;
  status: StoreStatus | string;
}

export type BankAccountVerificationStatus =
  'unverified' | 'pending_review' | 'verified' | 'rejected';

export interface StoreDetail extends Store {
  contactPhone?: string;
  contactEmail?: string;
  address?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  bankName?: string;
  bankCode?: string;
  bankAccountVerificationStatus?: BankAccountVerificationStatus;
  bankAccountRejectionReason?: string;
}

export type TaxonomyStatus = 'pending' | 'approved' | 'rejected';

export interface TaxonomyItem {
  id: string;
  name: string;
  slug: string;
  status: TaxonomyStatus | string;
  imageUrl?: string | null;
  proposedBy?: string;
  createdAt?: string;
}

export interface CategoryDeleteImpact {
  productCount: number;
  products: Array<{ id: string; name: string; slug: string }>;
}

export type TaxonomyDeleteImpact = CategoryDeleteImpact;

export interface TagDeleteImpact {
  productCount: number;
}

export interface DeleteCategoryResult {
  success: boolean;
  deletedId: string;
  detachedProductCount: number;
  notifiedStoreCount: number;
}

export interface DeleteTagResult {
  success: boolean;
  deletedId: string;
  detachedProductCount: number;
  notifiedStoreCount: number;
}

export interface DeletePetTypeResult {
  success: boolean;
  deletedId: string;
  detachedProductCount: number;
  notifiedStoreCount: number;
}

export interface DeleteBrandResult {
  success: boolean;
  deletedId: string;
  detachedProductCount: number;
  notifiedStoreCount: number;
}

export interface CreateCategoryInput {
  name: string;
  imageUrl?: string;
}

export interface CreatePetTypeInput {
  name: string;
  imageUrl?: string;
}

export interface SetPetTypeImageInput {
  petTypeId: string;
  imageUrl: string;
}

export interface SetCategoryImageInput {
  categoryId: string;
  imageUrl: string;
}

export interface UpdateCategoryInput {
  categoryId: string;
  name: string;
  slug?: string;
}

export interface UpdatePetTypeInput {
  petTypeId: string;
  name: string;
  slug?: string;
}

export interface UpdateTagInput {
  tagId: string;
  name: string;
  slug?: string;
}

export interface UpdateBrandInput {
  brandId: string;
  name: string;
  slug?: string;
}

export interface DeleteCategoryInput {
  id: string;
  replacementCategoryId?: string;
}

export interface DeletePetTypeInput {
  id: string;
}

export interface DeleteBrandInput {
  id: string;
}

export type StoreMemberRole = 'owner' | 'manager' | 'staff';

export interface StoreMember {
  id: string;
  storeId: string;
  userId: string;
  role: StoreMemberRole | string;
  email?: string;
  fullName?: string;
}

export interface StoreMemberInvitation {
  id: string;
  storeId: string;
  email: string;
  role: StoreMemberRole | string;
  status: string;
  expiresAt: string;
}

export interface MyPendingStoreInvitation {
  id: string;
  storeId: string;
  storeName: string;
  role: StoreMemberRole | string;
  status: string;
  expiresAt: string;
  token: string;
}

export interface InviteStoreMemberInput {
  email: string;
  role?: StoreMemberRole | string;
  storeRoleId?: string;
}

export interface StoreInvitationPreview {
  storeName: string;
  email: string;
  role: StoreMemberRole | string;
  expiresAt: string;
  userExists: boolean;
}

export interface UpdateStoreInput {
  name?: string;
  description?: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  contactPhone?: string;
  contactEmail?: string;
  address?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  bankName?: string;
  bankCode?: string;
}

export interface UpdateVendorProfileInput {
  fullName?: string;
  email?: string;
}

export interface VendorStore {
  store: Store;
  membershipRole: string;
}

export interface OrderItem {
  id: string;
  storeId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  fulfillmentStatus: string;
  trackingNumber?: string | null;
  fulfillmentProvider?: string | null;
  trackingUrl?: string | null;
  /** Parsed snapshot options from GraphQL JSON string; omit/empty when absent. */
  variantOptions?: Record<string, string> | null;
}

export type VariantRemovalBlockReason = 'HAS_ORDERS' | 'HAS_OPEN_CARTS';

export type VariantRemovalDisposition = 'DELETE' | 'CLEAR_CART_AND_DELETE' | 'RETIRE';

export interface ProductVariantSyncImpactRemoved {
  id: string;
  sku: string;
  optionKey: string;
  optionsJson?: string | null;
  reasons: VariantRemovalBlockReason[];
  disposition: VariantRemovalDisposition;
  openCartCount: number;
}

export interface ProductVariantSyncImpact {
  kept: number;
  new: number;
  removed: number;
  blocked: boolean;
  removedVariants: ProductVariantSyncImpactRemoved[];
}

export interface OrderShippingAddress {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  tumbon?: string | null;
  amphoe: string;
  province: string;
  postalCode: string;
}

export interface OrderStoreShipping {
  storeId: string;
  optionName: string;
  shippingFee: number;
}

export interface OrderPromotionApplication {
  code: string;
  name: string;
  /** `platform` or `store`. */
  scope: string;
  storeId?: string | null;
  discountAmount: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  createdAt: string;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  promotionUsages?: Array<{
    promotionId: string;
    code: string;
    name: string;
    scope: string;
    storeId?: string | null;
    discountAmount: number;
  }>;
  /** Set on vendor order detail when backend computed per-store discount attribution. */
  viewerStoreDiscountAmount?: number | null;
  promotionApplications?: OrderPromotionApplication[];
  total: number;
  paymentMethod: string;
  guestPhone?: string | null;
  guestName?: string | null;
  guestEmail?: string | null;
  shippingAddress?: OrderShippingAddress | null;
  storeShippings: OrderStoreShipping[];
  items: OrderItem[];
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResult {
  accessToken: string | null;
  refreshToken: string | null;
  user: User;
}

export interface RefreshResult {
  accessToken: string | null;
  refreshToken: string | null;
}

export interface UpdateOrderStatusInput {
  orderId: string;
  status: string;
  trackingNumber?: string;
  fulfillmentProvider?: string;
  trackingUrl?: string | null;
}

export interface AdminMarkOrderPaidManualInput {
  orderId: string;
  note: string;
  externalReference?: string | null;
}

export interface UpdateOrderShippingAddressAsAdminInput {
  orderId: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  tumbon?: string;
  amphoe: string;
  province: string;
  postalCode: string;
}

export interface RejectStoreInput {
  storeId: string;
  rejectionReason?: string;
}

export type ProductStatus = 'draft' | 'published' | 'archived';

export type ProductListingKind = 'normal' | 'special';

export interface ProductPublishChecklistItem {
  key: string;
  complete: boolean;
}

export interface ProductPublishChecklist {
  canPublish: boolean;
  items: ProductPublishChecklistItem[];
  missingKeys: string[];
}

export interface ProductImage {
  id: string;
  imageUrl: string;
  sortOrder: number;
  isThumbnail?: boolean;
}

export interface ProductVariant {
  id: string;
  sku: string;
  barcode?: string | null;
  price: number;
  /** Per-SKU strikethrough price; falls back to product.compareAtPrice on storefront when null. */
  compareAtPrice?: number | null;
  stockQuantity: number;
  optionsJson?: string | null;
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  slug: string;
  description?: string;
  basePrice: number;
  compareAtPrice?: number;
  warning?: string;
  expiryDate?: string;
  thumbnailUrl?: string;
  listingKind?: ProductListingKind | string;
  status: ProductStatus | string;
  category?: string;
  categoryId?: string;
  petTypeId?: string;
  brandId?: string;
  tags: string[];
  tagIds?: string[];
  images?: ProductImage[];
  variants?: ProductVariant[];
  averageRating?: number;
  reviewCount?: number;
  soldCount?: number;
}

export interface ProductsQueryParams {
  search?: string;
  storeId?: string;
  category?: string;
  tag?: string;
  petTypeIds?: string[];
  brandIds?: string[];
  /** Vendor list filter — e.g. `published` for campaign published-only pickers. */
  status?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
}

export interface ProductsResult {
  items: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface BatchPublishProductFailure {
  productId: string;
  code: string;
  message: string;
}

export interface BatchPublishProductsResult {
  publishedCount: number;
  failedCount: number;
  publishedIds: string[];
  failures: BatchPublishProductFailure[];
}

export interface BatchApproveReviewFailure {
  reviewId: string;
  code: string;
  message: string;
}

export interface BatchApproveReviewsResult {
  approvedCount: number;
  failedCount: number;
  approvedIds: string[];
  failures: BatchApproveReviewFailure[];
}

export interface CreateProductInput {
  name: string;
  description?: string;
  basePrice: number;
  compareAtPrice?: number | null;
  category?: string;
  categoryId?: string;
  tags?: string[];
  tagIds?: string[];
  petTypeId?: string;
  brandId?: string;
  listingKind?: ProductListingKind;
}

export interface UpdateProductInput {
  name?: string;
  description?: string;
  basePrice?: number;
  /** Pass null to clear the strikethrough / discount display price. */
  compareAtPrice?: number | null;
  warning?: string;
  expiryDate?: string;
  status?: ProductStatus | string;
  category?: string;
  categoryId?: string;
  tags?: string[];
  tagIds?: string[];
  petTypeId?: string;
  brandId?: string;
  listingKind?: ProductListingKind;
}

export interface AddProductImageInput {
  url: string;
  sortOrder?: number;
  altText?: string;
}

export interface UpdateProductImageInput {
  sortOrder?: number;
  altText?: string;
}

export interface SyncVariantInput {
  id?: string;
  sku: string;
  barcode?: string | null;
  stockQuantity: number;
  /** Absolute THB sell price (preferred for sync). */
  price?: number;
  priceModifier?: number;
  compareAtPrice?: number | null;
  attributes: Record<string, string>;
}

export interface StoreAnalytics {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  pendingOrders: number;
  recentOrders: number;
}

export interface PlatformAnalytics {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  totalStores: number;
  pendingStores: number;
  totalCustomers: number;
}

export interface StoreCustomerSummary {
  year: number;
  month: number;
  lifetimeMonths: number | null;
  repeatRate: number | null;
  purchasesPerMonth: number | null;
  averageOrderValue: number | null;
  newCustomerCount: number;
  oldCustomerCount: number;
  oldCustomerPercent: number | null;
  orderCount: number;
  buyersInMonth: number;
  totalCustomers: number;
}

export interface CustomerPurchaseSummary {
  year: number;
  month: number;
  purchasesInMonth: number;
  averageOrderValue: number | null;
  cohortLabel: string;
  cohortLabelTh: string;
  lastOrderAt: string | null;
  monthsSinceLastOrder: number | null;
  daysSinceLastOrder: number | null;
}

export interface SalesTimePoint {
  date: string;
  revenue: number;
  orderCount: number;
}

export interface SalesBreakdownItem {
  label: string;
  revenue: number;
  orderCount: number;
}

export interface TopStore {
  storeId: string;
  storeName: string;
  revenue: number;
  orderCount: number;
}

export type PromotionType =
  | 'percentage'
  | 'fixed_amount'
  | 'free_shipping'
  | 'buy_x_get_y'
  | 'fixed_shipping_discount'
  | 'percentage_shipping_discount';

export type PromotionScope = 'platform' | 'store';

export interface Promotion {
  id: string;
  storeId?: string;
  code: string;
  name: string;
  description?: string;
  type: PromotionType | string;
  scope: PromotionScope | string;
  discountValue: number;
  minPurchaseAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usagePerCustomer: number;
  usageCount: number;
  isActive: boolean;
  autoApply: boolean;
  showInPromotionList: boolean;
  priority: number;
  conditions?: string;
  startsAt?: string;
  expiresAt?: string;
  createdAt?: string;
}

export interface CreatePromotionInput {
  code: string;
  name: string;
  description?: string;
  type: PromotionType | string;
  storeId?: string;
  discountValue: number;
  minPurchaseAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usagePerCustomer?: number;
  autoApply?: boolean;
  showInPromotionList?: boolean;
  priority?: number;
  conditions?: string;
  startsAt?: string;
  expiresAt?: string;
}

export interface UpdatePromotionInput {
  code?: string;
  name?: string;
  description?: string;
  type?: PromotionType | string;
  discountValue?: number;
  minPurchaseAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usagePerCustomer?: number;
  autoApply?: boolean;
  showInPromotionList?: boolean;
  priority?: number;
  conditions?: string;
  startsAt?: string;
  expiresAt?: string;
}

export interface SaleCampaignItem {
  id: string;
  campaignId: string;
  productId: string;
  variantId?: string | null;
  compareAtPrice?: number | null;
  discountPercent?: number | null;
  productName?: string | null;
  variantSku?: string | null;
}

export interface SaleCampaign {
  id: string;
  storeId: string;
  name: string;
  description?: string | null;
  startsAt?: string | null;
  expiresAt?: string | null;
  isActive: boolean;
  priority: number;
  items: SaleCampaignItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface SaleCampaignItemInput {
  productId: string;
  variantId?: string;
  compareAtPrice?: number;
  discountPercent: number;
}

export interface CreateSaleCampaignInput {
  name: string;
  description?: string;
  startsAt?: string;
  expiresAt?: string;
  isActive?: boolean;
  priority?: number;
  storeId?: string;
  items: SaleCampaignItemInput[];
}

export interface UpdateSaleCampaignInput {
  name?: string;
  description?: string;
  startsAt?: string;
  expiresAt?: string;
  isActive?: boolean;
  priority?: number;
  items?: SaleCampaignItemInput[];
}

export type StoreRequestStatus = 'pending' | 'approved' | 'rejected';

export interface StoreRequest {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  contactPhone?: string;
  contactEmail?: string;
  address?: string;
  status: StoreRequestStatus | string;
  rejectionReason?: string;
  createdAt?: string;
}

export interface SubmitStoreRequestInput {
  storeName: string;
  description?: string;
  contactPhone?: string;
  contactEmail?: string;
  address?: string;
  logoUrl?: string;
}

export type StoreReactivationRequestStatus = 'pending' | 'approved' | 'rejected';

export interface StoreReactivationRequestImage {
  id: string;
  imageUrl: string;
  sortOrder: number;
}

export interface StoreReactivationRequest {
  id: string;
  storeId: string;
  storeName: string;
  submittedByUserId: string;
  submittedByFullName?: string;
  submittedByEmail?: string;
  title: string;
  content: string;
  status: StoreReactivationRequestStatus | string;
  reviewNote?: string;
  images: StoreReactivationRequestImage[];
  createdAt?: string;
  updatedAt?: string;
  reviewedAt?: string;
}

export interface SubmitStoreReactivationRequestInput {
  storeId: string;
  title: string;
  content: string;
  mediaUrls?: string[];
}

export interface RegisterVendorInput {
  email: string;
  password: string;
  fullName: string;
}

export interface AdminStore extends StoreDetail {
  ownerId?: string;
  ownerEmail?: string;
  ownerFullName?: string;
  createdAt?: string;
  /** Nullable Int from AdminStoreType. NULL/undefined = platform default (UI shows 7). */
  commissionRate?: number | null;
}

export interface CreateStoreAsAdminInput {
  ownerUserId: string;
  name: string;
  description?: string;
  contactPhone?: string;
  contactEmail?: string;
  address?: string;
}

export interface UpdateStoreAsAdminInput {
  name?: string;
  slug?: string;
  description?: string | null;
  logoUrl?: string;
  bannerUrl?: string;
  status?: StoreStatus | string;
  contactPhone?: string | null;
  contactEmail?: string | null;
  address?: string | null;
  ownerId?: string | null;
  commissionRate?: number;
}

export interface AdminVendor {
  id: string;
  email: string;
  fullName: string;
  role: string;
  isActive?: boolean;
  lastLoginAt?: string;
  createdAt?: string;
  storeCount?: number;
  stores?: AdminVendorStore[];
}

export interface AdminVendorStore {
  id: string;
  name: string;
  slug: string;
  status: string;
}

export interface AdminVendorMembership {
  storeId: string;
  storeName: string;
  storeSlug: string;
  storeStatus: string;
  role: string;
  joinedAt: string;
}

export interface AdminVendorActivity {
  kind: string;
  occurredAt: string;
  storeId?: string | null;
  storeName?: string | null;
  orderNumber?: string | null;
}

export interface AdminVendorInsights {
  storeCount: number;
  membershipCount: number;
  totalRevenue: number;
  orderCount: number;
  averageOrderValue: number;
  lastOrderAt?: string | null;
  lastActivityAt?: string | null;
  memberships: AdminVendorMembership[];
  activities: AdminVendorActivity[];
  recentOrders: AdminCustomerRecentOrder[];
}

export interface AdminVendorDetail extends AdminVendor {
  emailVerified: boolean;
  stores: AdminVendorStore[];
  insights: AdminVendorInsights;
}

export interface UpdateVendorAsAdminInput {
  fullName?: string;
  email?: string;
  isActive?: boolean;
}

export interface AdminCustomer {
  id: string;
  phone: string;
  fullName?: string | null;
  email?: string | null;
  dateOfBirth?: string | null;
  isVerified: boolean;
  isActive: boolean;
  isGuest?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminCustomerOrderItemSummary {
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface AdminCustomerRecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: AdminCustomerOrderItemSummary[];
}

export interface AdminCustomerInsights {
  totalSpent: number;
  orderCount: number;
  averageOrderValue: number;
  lastOrderAt?: string | null;
  addressCount: number;
  favoriteCount: number;
  recentOrders: AdminCustomerRecentOrder[];
}

export interface AdminCustomerDetail extends AdminCustomer {
  insights: AdminCustomerInsights;
}

export interface UpdateCustomerAsAdminInput {
  fullName?: string | null;
  email?: string | null;
  phone?: string;
  dateOfBirth?: string | null;
}

export interface SavedAddress {
  id: string;
  label?: string | null;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string | null;
  tumbon?: string | null;
  amphoe: string;
  province: string;
  postalCode: string;
  isDefault: boolean;
}

export interface CreateCustomerAddressAsAdminInput {
  label: string;
  recipientName: string;
  recipientPhone: string;
  addressLine1: string;
  addressLine2?: string;
  tumbon?: string;
  amphoe: string;
  province: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface UpdateCustomerAddressAsAdminInput {
  label?: string;
  recipientName?: string;
  recipientPhone?: string;
  addressLine1?: string;
  addressLine2?: string | null;
  tumbon?: string | null;
  amphoe?: string;
  province?: string;
  postalCode?: string;
  isDefault?: boolean;
}

export interface VendorCustomer {
  id: string;
  phone: string;
  fullName?: string | null;
  email?: string | null;
  isVerified: boolean;
  isGuest?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface VendorCustomerStoreReviewSummary {
  id: string;
  productName: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
}

export interface VendorCustomerFavoriteProductSummary {
  productName: string;
  createdAt: string;
}

export interface VendorCustomerStoreInsights {
  totalSpent: number;
  orderCount: number;
  averageOrderValue: number;
  lastOrderAt?: string | null;
  favoriteCount: number;
  reviewCount: number;
  recentOrders: AdminCustomerRecentOrder[];
  recentReviews: VendorCustomerStoreReviewSummary[];
  favoriteProducts: VendorCustomerFavoriteProductSummary[];
}

export interface VendorCustomerDetail extends VendorCustomer {
  insights: VendorCustomerStoreInsights;
}

export interface CustomersQueryParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface AdminStoresQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sort?: string;
}

export interface AdminVendorsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sort?: string;
}

export interface PromotionsQueryParams {
  page?: number;
  limit?: number;
}

export type StoreProductReviewReplyFilter = 'all' | 'unreplied' | 'replied';
export type StoreProductReviewRatingFilter = 'all' | '1' | '2' | '3' | '4' | '5';

export interface StoreProductReviewsParams {
  page?: number;
  limit?: number;
  replyFilter?: StoreProductReviewReplyFilter;
  ratingFilter?: StoreProductReviewRatingFilter;
}

export interface VendorInvitation {
  id: string;
  email: string;
  status: string;
  expiresAt: string;
  token?: string;
  createdAt?: string;
}

export interface InviteVendorInput {
  email: string;
}

export interface ReviewReply {
  id: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewImage {
  id: string;
  url: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  productName?: string;
  productSlug?: string;
  productImageUrl?: string;
  rating: number;
  comment?: string;
  status: string;
  createdAt?: string;
  customerId?: string | null;
  customerName?: string;
  customerProfilePhotoUrl?: string | null;
  images?: ReviewImage[];
  reply?: ReviewReply | null;
}

export interface StoreReviewSummary {
  averageRating: number;
  reviewCount: number;
  rating5Count: number;
  rating4Count: number;
  rating3Count: number;
  rating2Count: number;
  rating1Count: number;
  productBreakdown?: Array<{
    productId: string;
    productName: string;
    averageRating: number;
    reviewCount: number;
  }>;
}

export interface TopProduct {
  productId: string;
  productName: string;
  totalSold: number;
  revenue: number;
}

export interface ShippingProvider {
  id: string;
  name: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface StoreShippingOption {
  id: string;
  storeId: string;
  name: string;
  description?: string;
  price: number;
  sortOrder?: number;
  isActive: boolean;
  providerId?: string;
}

export interface CreateShippingProviderInput {
  name: string;
}

export interface UpdateShippingProviderInput {
  name?: string;
  isActive?: boolean;
}

export interface CreateShippingOptionInput {
  name: string;
  description?: string;
  price: number;
  sortOrder?: number;
  isActive?: boolean;
  providerId?: string;
}

export interface UpdateShippingOptionInput {
  name?: string;
  description?: string;
  price?: number;
  sortOrder?: number;
  isActive?: boolean;
  providerId?: string;
}

export interface PlatformBanner {
  id: string;
  title: string;
  imageUrl: string;
  mobileImageUrl?: string | null;
  linkUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
}

export interface CreatePlatformBannerInput {
  title: string;
  imageUrl: string;
  mobileImageUrl?: string | null;
  linkUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdatePlatformBannerInput {
  id: string;
  title?: string;
  imageUrl?: string;
  mobileImageUrl?: string | null;
  linkUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface PlatformSponsor {
  id: string;
  name: string;
  imageUrl: string;
  linkUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
}

export interface CreatePlatformSponsorInput {
  name: string;
  imageUrl: string;
  linkUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdatePlatformSponsorInput {
  id: string;
  name?: string;
  imageUrl?: string;
  linkUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface PlatformAd {
  id: string;
  title: string;
  imageUrl: string;
  linkUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
}

export interface CreatePlatformAdInput {
  title: string;
  imageUrl: string;
  linkUrl?: string | null;
  isActive?: boolean;
}

export interface UpdatePlatformAdInput {
  id: string;
  title?: string;
  imageUrl?: string;
  linkUrl?: string | null;
  isActive?: boolean;
}

/** Singleton login page branding — not PlatformBanner (uses desktopImageUrl, not imageUrl). */
export interface LoginPageImages {
  desktopImageUrl: string | null;
  mobileImageUrl: string | null;
  altText: string | null;
}

export interface UpdateLoginPageImagesInput {
  desktopImageUrl: string;
  mobileImageUrl?: string | null;
  altText?: string | null;
}

export interface BankTransferDetails {
  bankName: string;
  accountName: string;
  accountNumber: string;
  branchName: string | null;
}

export interface BankTransferSettings {
  enabled: boolean;
  bankName: string;
  accountName: string;
  accountNumber: string;
  branchName: string | null;
}

export interface UpdateBankTransferDetailsInput {
  enabled: boolean;
  bankName: string;
  accountName: string;
  accountNumber: string;
  branchName?: string | null;
}

export interface StorefrontMaintenance {
  enabled: boolean;
  reason: 'MAINTENANCE' | 'NOT_READY' | 'SYSTEM_UPDATE' | 'OTHER' | null;
  customMessage: string | null;
  untilAt: string | null;
}

export interface UpdateStorefrontMaintenanceInput {
  enabled: boolean;
  reason?: 'MAINTENANCE' | 'NOT_READY' | 'SYSTEM_UPDATE' | 'OTHER' | null;
  customMessage?: string | null;
  untilAt?: string | null;
}

export interface AdminTeamMember {
  id: string;
  email: string;
  fullName: string;
  isActive: boolean;
  role: string;
  createdAt?: string;
}

export interface AdminInvitation {
  id: string;
  email: string;
  status: string;
  role: string;
  expiresAt: string;
  userExists?: boolean | null;
}

export interface InviteAdminInput {
  email: string;
  role?: 'admin' | 'marketing';
  adminRoleId?: string;
}

export interface PayoutSummary {
  storeId: string;
  grossRevenue: number;
  totalPaidOut: number;
  availableBalance: number;
  pendingPayoutAmount: number;
  minimumPayoutAmount: number;
  canRequestPayout: boolean;
  productSold: number;
  shippingFees: number;
  commissionAmount: number;
  commissionRate: number | null;
}

export interface Payout {
  id: string;
  storeId: string;
  amount: number;
  netAmount: number;
  status: string;
  settlementRail: string;
  notes?: string | null;
  failureReason?: string | null;
  processedAt?: string | null;
  createdAt: string;
  productSold: number | null;
  shippingFees: number | null;
  commissionAmount: number | null;
  commissionRate: number | null;
}

export type {
  AuditActorType,
  AdminAuditLog,
  AdminAuditLogsFilter,
  AdminAuditLogsQueryParams,
} from './audit-logs';

export type OrderAuditEventType =
  'ORDER_PLACED' | 'PAYMENT_METHOD_CHANGED' | 'PAYMENT_APPROVED' | 'ORDER_ACCEPTED';

export type OrderAuditActorType = 'customer' | 'admin' | 'vendor' | 'system';

export interface OrderAuditLogDetails {
  paymentMethod?: string | null;
  previousPaymentMethod?: string | null;
  newPaymentMethod?: string | null;
  approvalMethod?: string | null;
  note?: string | null;
  storeId?: string | null;
}

export interface OrderAuditLogEntry {
  id: string;
  orderId: string;
  eventType: OrderAuditEventType;
  occurredAt: string;
  actorType: OrderAuditActorType;
  actorId?: string | null;
  actorLabel?: string | null;
  storeId?: string | null;
  details: OrderAuditLogDetails;
}

export interface OrderAuditLog {
  orderId: string;
  entries: OrderAuditLogEntry[];
}
