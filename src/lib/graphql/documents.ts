import { gql } from '@apollo/client';

export const ME_QUERY = gql`
  query Me {
    me {
      user {
        id
        email
        fullName
        role
        storeId
        profilePhotoUrl
        emailVerified
        availablePortals
      }
    }
  }
`;

export const VENDOR_LOGIN = gql`
  mutation VendorLogin($input: VendorLoginInput!) {
    vendorLogin(input: $input) {
      tokens {
        accessToken
        refreshToken
      }
      user {
        id
        email
        fullName
        role
        emailVerified
        availablePortals
      }
    }
  }
`;

export const ADMIN_LOGIN = gql`
  mutation AdminLogin($input: VendorLoginInput!) {
    adminLogin(input: $input) {
      tokens {
        accessToken
        refreshToken
      }
      user {
        id
        email
        fullName
        role
        emailVerified
        availablePortals
      }
    }
  }
`;

export const REFRESH_TOKEN = gql`
  mutation RefreshToken($input: RefreshTokenInput!) {
    refreshToken(input: $input) {
      accessToken
      refreshToken
    }
  }
`;

export const SWITCH_PORTAL = gql`
  mutation SwitchPortal($input: SwitchPortalInput!) {
    switchPortal(input: $input) {
      tokens {
        accessToken
        refreshToken
      }
      user {
        id
        email
        fullName
        role
        storeId
        profilePhotoUrl
        emailVerified
        availablePortals
      }
    }
  }
`;

export const SWITCH_STORE = gql`
  mutation SwitchStore($input: SwitchStoreInput!) {
    switchStore(input: $input) {
      tokens {
        accessToken
        refreshToken
      }
      user {
        id
        email
        fullName
        role
        storeId
        availablePortals
      }
    }
  }
`;

export const MY_STORES_QUERY = gql`
  query MyStores {
    myStores {
      membershipRole
      store {
        id
        name
        slug
        description
        logoUrl
        bannerUrl
        status
      }
    }
  }
`;

export const PENDING_STORES_QUERY = gql`
  query PendingStores {
    pendingStores {
      id
      name
      slug
      description
      logoUrl
      bannerUrl
      status
    }
  }
`;

export const APPROVE_STORE = gql`
  mutation ApproveStore($input: ApproveStoreInput!) {
    approveStore(input: $input) {
      id
      name
      slug
      status
    }
  }
`;

export const REJECT_STORE = gql`
  mutation RejectStore($input: RejectStoreInput!) {
    rejectStore(input: $input) {
      id
      name
      slug
      status
    }
  }
`;

export const VENDOR_ORDERS_QUERY = gql`
  query VendorOrders(
    $storeId: String!
    $page: Int
    $limit: Int
    $queue: VendorOrderQueueFilter
    $status: String
    $paymentMethod: String
    $search: String
  ) {
    vendorOrders(
      storeId: $storeId
      page: $page
      limit: $limit
      queue: $queue
      status: $status
      paymentMethod: $paymentMethod
      search: $search
    ) {
      items {
        id
        orderNumber
        status
        createdAt
        subtotal
        shippingFee
        discountAmount
        total
        paymentMethod
        guestPhone
        guestName
        guestEmail
        shippingAddress {
          fullName
        }
        items {
          id
          storeId
          fulfillmentStatus
          trackingNumber
          fulfillmentProvider
          trackingUrl
        }
      }
      pagination {
        page
        limit
        total
        totalPages
      }
      actionableCount
    }
  }
`;

export const VENDOR_ORDER_QUERY = gql`
  query VendorOrder($storeId: String!, $id: String!) {
    vendorOrder(storeId: $storeId, id: $id) {
      id
      orderNumber
      status
      createdAt
      subtotal
      shippingFee
      discountAmount
      viewerStoreDiscountAmount
      promotionApplications {
        code
        name
        scope
        storeId
        discountAmount
      }
      total
      paymentMethod
      guestPhone
      guestName
      guestEmail
      promotionUsages {
        promotionId
        code
        name
        scope
        storeId
        discountAmount
      }
      items {
        id
        storeId
        productName
        unitPrice
        quantity
        subtotal
        fulfillmentStatus
        trackingNumber
        fulfillmentProvider
        trackingUrl
        variantOptions
      }
      storeShippings {
        storeId
        optionName
        shippingFee
      }
      shippingAddress {
        fullName
        phone
        addressLine1
        addressLine2
        tumbon
        amphoe
        province
        postalCode
      }
    }
  }
`;

const ADMIN_ORDER_FIELDS = `
  order {
    id
    orderNumber
    status
    createdAt
    subtotal
    shippingFee
    discountAmount
    promotionApplications {
      code
      name
      scope
      storeId
      discountAmount
    }
    promotionUsages {
      promotionId
      code
      name
      scope
      storeId
      discountAmount
    }
    total
    paymentMethod
    guestPhone
    guestName
    guestEmail
    items {
      id
      storeId
      productName
      unitPrice
      quantity
      subtotal
      fulfillmentStatus
      trackingNumber
      fulfillmentProvider
      trackingUrl
      variantOptions
    }
    storeShippings {
      storeId
      optionName
      shippingFee
    }
    shippingAddress {
      fullName
      phone
      addressLine1
      addressLine2
      tumbon
      amphoe
      province
      postalCode
    }
  }
  stores {
    id
    name
  }
  customer {
    id
    fullName
    phone
    email
  }
  beamChargeId
  beamTransactionUrl
`;

const ADMIN_ORDER_LIST_FIELDS = `
  order {
    id
    orderNumber
    status
    createdAt
    total
    paymentMethod
    guestPhone
    guestName
    shippingAddress {
      phone
    }
  }
  stores {
    id
    name
  }
  customer {
    id
    fullName
    phone
  }
`;

export const ADMIN_ORDERS_QUERY = gql`
  query AdminOrders($page: Int, $limit: Int, $search: String, $status: String) {
    adminOrders(page: $page, limit: $limit, search: $search, status: $status) {
      items {
        ${ADMIN_ORDER_LIST_FIELDS}
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const ADMIN_ORDER_QUERY = gql`
  query AdminOrder($id: String!) {
    adminOrder(id: $id) {
      ${ADMIN_ORDER_FIELDS}
    }
  }
`;

export const UPDATE_ORDER_STATUS = gql`
  mutation UpdateOrderStatus($input: UpdateOrderStatusInput!) {
    updateOrderStatus(input: $input) {
      id
      orderNumber
      status
    }
  }
`;

export const ADMIN_MARK_ORDER_PAID_MANUAL = gql`
  mutation AdminMarkOrderPaidManual($input: AdminMarkOrderPaidManualInput!) {
    adminMarkOrderPaidManual(input: $input) {
      id
      orderNumber
      status
    }
  }
`;

export const UPDATE_ORDER_SHIPPING_ADDRESS_AS_ADMIN = gql`
  mutation UpdateOrderShippingAddressAsAdmin($input: UpdateOrderShippingAddressAsAdminInput!) {
    updateOrderShippingAddressAsAdmin(input: $input) {
      id
      orderNumber
      shippingAddress {
        fullName
        phone
        addressLine1
        addressLine2
        tumbon
        amphoe
        province
        postalCode
      }
    }
  }
`;

const VENDOR_ORDER_WORKFLOW_FIELDS = `
  id
  orderNumber
  status
  items {
    id
    storeId
    fulfillmentStatus
    trackingNumber
    fulfillmentProvider
    trackingUrl
  }
`;

export const MARK_VENDOR_ORDER_PAID = gql`
  mutation MarkVendorOrderPaid($orderId: String!) {
    markVendorOrderPaid(orderId: $orderId) {
      ${VENDOR_ORDER_WORKFLOW_FIELDS}
    }
  }
`;

export const PENDING_BANK_TRANSFER_ORDERS_QUERY = gql`
  query PendingBankTransferOrders($page: Int, $limit: Int) {
    pendingBankTransferOrders(page: $page, limit: $limit) {
      items {
        id
        orderNumber
        status
        paymentMethod
        total
        guestName
        guestPhone
        guestEmail
        createdAt
        items {
          id
          productName
          quantity
          storeId
        }
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const CONFIRM_BANK_TRANSFER_PAID_MUTATION = gql`
  mutation ConfirmBankTransferPaid($orderId: String!, $note: String) {
    confirmBankTransferPaid(orderId: $orderId, note: $note) {
      id
      orderNumber
      status
      paymentMethod
      total
    }
  }
`;

export const ACKNOWLEDGE_VENDOR_ORDER = gql`
  mutation AcknowledgeVendorOrder($orderId: String!) {
    acknowledgeVendorOrder(orderId: $orderId) {
      ${VENDOR_ORDER_WORKFLOW_FIELDS}
    }
  }
`;

export const SHIP_VENDOR_ORDER = gql`
  mutation ShipVendorOrder($input: ShipVendorOrderInput!) {
    shipVendorOrder(input: $input) {
      ${VENDOR_ORDER_WORKFLOW_FIELDS}
    }
  }
`;

export const CANCEL_VENDOR_ORDER = gql`
  mutation CancelVendorOrder($orderId: String!) {
    cancelVendorOrder(orderId: $orderId) {
      ${VENDOR_ORDER_WORKFLOW_FIELDS}
    }
  }
`;

export const STORES_QUERY = gql`
  query Stores {
    stores {
      id
      name
      slug
      description
      logoUrl
      bannerUrl
      status
    }
  }
`;

export const STORE_QUERY = gql`
  query Store($id: String!) {
    store(id: $id) {
      id
      name
      slug
      description
      logoUrl
      bannerUrl
      status
    }
  }
`;

const PRODUCT_IMAGE_FIELDS = `
  id
  imageUrl
  sortOrder
  isThumbnail
`;

const PRODUCT_DETAIL_FIELDS = `
  id
  storeId
  name
  slug
  description
  basePrice
  warning
  expiryDate
  listingKind
  thumbnailUrl
  status
  category
  categoryId
  petTypeId
  brandId
  tags
  tagIds
  images {
    ${PRODUCT_IMAGE_FIELDS}
  }
  variants {
    id
    sku
    barcode
    price
    compareAtPrice
    stockQuantity
    optionsJson
  }
`;

const PRODUCT_LIST_FIELDS = `
  id
  storeId
  name
  slug
  basePrice
  thumbnailUrl
  status
  category
  categoryId
  petTypeId
  brandId
  tags
  tagIds
  images {
    imageUrl
    isThumbnail
  }
  variants {
    price
    stockQuantity
  }
`;

export const PRODUCTS_QUERY = gql`
  query Products(
    $search: String
    $storeId: String
    $category: String
    $page: Int
    $limit: Int
  ) {
    products(search: $search, storeId: $storeId, category: $category, page: $page, limit: $limit) {
      items {
        ${PRODUCT_LIST_FIELDS}
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const CREATE_PRODUCT = gql`
  mutation CreateProduct($input: CreateProductInput!) {
    createProduct(input: $input) {
      id
      storeId
      name
      slug
      description
      basePrice
      warning
      expiryDate
      listingKind
      thumbnailUrl
      status
      category
      categoryId
      petTypeId
      brandId
      tags
      tagIds
    }
  }
`;

export const UPDATE_PRODUCT = gql`
  mutation UpdateProduct($id: String!, $input: UpdateProductInput!) {
    updateProduct(id: $id, input: $input) {
      id
      storeId
      name
      slug
      description
      basePrice
      compareAtPrice
      warning
      expiryDate
      listingKind
      thumbnailUrl
      status
      category
      categoryId
      petTypeId
      brandId
      tags
      tagIds
      images {
        ${PRODUCT_IMAGE_FIELDS}
      }
    }
  }
`;

export const DELETE_PRODUCT = gql`
  mutation DeleteProduct($id: String!) {
    deleteProduct(id: $id)
  }
`;

export const PRODUCT_QUERY = gql`
  query Product($id: String!) {
    vendorProduct(id: $id) {
      ${PRODUCT_DETAIL_FIELDS}
      averageRating
      reviewCount
      soldCount
      compareAtPrice
    }
  }
`;

export const PRODUCT_PUBLISH_CHECKLIST_QUERY = gql`
  query ProductPublishChecklist($productId: String!) {
    productPublishChecklist(productId: $productId) {
      canPublish
      missingKeys
      items {
        key
        complete
      }
    }
  }
`;

export const PUBLISH_PRODUCT = gql`
  mutation PublishProduct($id: String!) {
    publishProduct(id: $id) {
      id
      status
    }
  }
`;

export const PUBLISH_PRODUCTS = gql`
  mutation PublishProducts($ids: [String!]!) {
    publishProducts(ids: $ids) {
      publishedCount
      failedCount
      publishedIds
      failures {
        productId
        code
        message
      }
    }
  }
`;

export const VENDOR_PRODUCTS_QUERY = gql`
  query VendorProducts(
    $search: String
    $category: String
    $tag: String
    $petTypeIds: [String!]
    $brandIds: [String!]
    $minPrice: Float
    $maxPrice: Float
    $status: String
    $page: Int
    $limit: Int
  ) {
    vendorProducts(
      search: $search
      category: $category
      tag: $tag
      petTypeIds: $petTypeIds
      brandIds: $brandIds
      minPrice: $minPrice
      maxPrice: $maxPrice
      status: $status
      page: $page
      limit: $limit
    ) {
      items {
        ${PRODUCT_LIST_FIELDS}
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const VENDOR_PRODUCT_STATUS_PROBE_QUERY = gql`
  query VendorProductStatusProbe($status: String, $page: Int, $limit: Int) {
    vendorProducts(status: $status, page: $page, limit: $limit) {
      items {
        id
        status
      }
    }
  }
`;

export const VENDOR_PUBLISHABLE_PRODUCTS_QUERY = gql`
  query VendorPublishableProducts($search: String, $page: Int, $limit: Int) {
    vendorPublishableProducts(search: $search, page: $page, limit: $limit) {
      items {
        ${PRODUCT_LIST_FIELDS}
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const VENDOR_PUBLISHABLE_PRODUCT_IDS_QUERY = gql`
  query VendorPublishableProductIds($search: String) {
    vendorPublishableProductIds(search: $search) {
      ids
      total
    }
  }
`;

export const SYNC_PRODUCT_VARIANTS = gql`
  mutation SyncProductVariants($productId: String!, $variants: [SyncProductVariantItemInput!]!) {
    syncProductVariants(productId: $productId, variants: $variants) {
      id
      sku
      barcode
      price
      compareAtPrice
      stockQuantity
      optionsJson
    }
  }
`;

export const UPDATE_PRODUCT_VARIANT = gql`
  mutation UpdateProductVariant($variantId: String!, $input: UpdateProductVariantInput!) {
    updateProductVariant(variantId: $variantId, input: $input) {
      id
      sku
      barcode
      price
      compareAtPrice
      stockQuantity
      optionsJson
    }
  }
`;

export const PRODUCT_VARIANT_SYNC_IMPACT = gql`
  query ProductVariantSyncImpact($productId: String!, $variants: [SyncProductVariantItemInput!]!) {
    productVariantSyncImpact(productId: $productId, variants: $variants) {
      kept
      new
      removed
      blocked
      removedVariants {
        id
        sku
        optionKey
        optionsJson
        reasons
        disposition
        openCartCount
      }
    }
  }
`;

export const ADD_PRODUCT_IMAGE = gql`
  mutation AddProductImage($productId: String!, $input: AddProductImageInput!) {
    addProductImage(productId: $productId, input: $input) {
      ${PRODUCT_IMAGE_FIELDS}
    }
  }
`;

export const UPDATE_PRODUCT_IMAGE = gql`
  mutation UpdateProductImage($imageId: String!, $input: UpdateProductImageInput!) {
    updateProductImage(imageId: $imageId, input: $input) {
      ${PRODUCT_IMAGE_FIELDS}
    }
  }
`;

export const DELETE_PRODUCT_IMAGE = gql`
  mutation DeleteProductImage($imageId: String!) {
    deleteProductImage(imageId: $imageId)
  }
`;

export const SET_PRODUCT_THUMBNAIL = gql`
  mutation SetProductThumbnail($productId: String!, $imageId: String!) {
    setProductThumbnail(productId: $productId, imageId: $imageId) {
      ${PRODUCT_IMAGE_FIELDS}
    }
  }
`;

export const REORDER_PRODUCT_IMAGES = gql`
  mutation ReorderProductImages($productId: String!, $imageIds: [ID!]!) {
    reorderProductImages(productId: $productId, imageIds: $imageIds) {
      ${PRODUCT_IMAGE_FIELDS}
    }
  }
`;

export const STORE_ANALYTICS_QUERY = gql`
  query StoreAnalytics($storeId: String!, $fromDate: String, $toDate: String) {
    storeAnalytics(storeId: $storeId, fromDate: $fromDate, toDate: $toDate) {
      totalOrders
      totalRevenue
      totalProducts
      pendingOrders
      recentOrders
    }
  }
`;

export const PLATFORM_ANALYTICS_QUERY = gql`
  query PlatformAnalytics($fromDate: String, $toDate: String) {
    platformAnalytics(fromDate: $fromDate, toDate: $toDate) {
      totalOrders
      totalRevenue
      averageOrderValue
      totalStores
      pendingStores
      totalCustomers
    }
  }
`;

export const STORE_CUSTOMER_SUMMARY_QUERY = gql`
  query StoreCustomerSummary($storeId: String!, $year: Int!, $month: Int!) {
    storeCustomerSummary(storeId: $storeId, year: $year, month: $month) {
      year
      month
      lifetimeMonths
      repeatRate
      purchasesPerMonth
      averageOrderValue
      newCustomerCount
      oldCustomerCount
      oldCustomerPercent
      orderCount
      buyersInMonth
      totalCustomers
    }
  }
`;

export const CUSTOMER_PURCHASE_SUMMARY_QUERY = gql`
  query CustomerPurchaseSummary($customerId: String!, $year: Int!, $month: Int!) {
    customerPurchaseSummary(customerId: $customerId, year: $year, month: $month) {
      year
      month
      purchasesInMonth
      averageOrderValue
      cohortLabel
      cohortLabelTh
      lastOrderAt
      monthsSinceLastOrder
      daysSinceLastOrder
    }
  }
`;

export const PLATFORM_SALES_OVER_TIME_QUERY = gql`
  query PlatformSalesOverTime($fromDate: String, $toDate: String) {
    platformSalesOverTime(fromDate: $fromDate, toDate: $toDate) {
      date
      revenue
      orderCount
    }
  }
`;

export const PLATFORM_SALES_BY_PAYMENT_QUERY = gql`
  query PlatformSalesByPaymentMethod($fromDate: String, $toDate: String) {
    platformSalesByPaymentMethod(fromDate: $fromDate, toDate: $toDate) {
      label
      revenue
      orderCount
    }
  }
`;

export const PLATFORM_SALES_BY_CATEGORY_QUERY = gql`
  query PlatformSalesByCategory($fromDate: String, $toDate: String, $limit: Int) {
    platformSalesByCategory(fromDate: $fromDate, toDate: $toDate, limit: $limit) {
      label
      revenue
      orderCount
    }
  }
`;

export const PLATFORM_TOP_PRODUCTS_QUERY = gql`
  query PlatformTopProducts($limit: Int) {
    platformTopProducts(limit: $limit) {
      productId
      name
      unitsSold
      revenue
    }
  }
`;

export const PLATFORM_TOP_STORES_QUERY = gql`
  query PlatformTopStores($limit: Int) {
    platformTopStores(limit: $limit) {
      storeId
      storeName
      revenue
      orderCount
    }
  }
`;

export const STORE_MEMBERS_QUERY = gql`
  query StoreMembers($storeId: String) {
    storeMembers(storeId: $storeId) {
      id
      storeId
      userId
      role
      email
      fullName
    }
  }
`;

export const STORE_INVITATIONS_QUERY = gql`
  query StoreInvitations {
    storeInvitations {
      id
      storeId
      email
      role
      status
      expiresAt
    }
  }
`;

export const MY_PENDING_STORE_INVITATIONS_QUERY = gql`
  query MyPendingStoreInvitations {
    myPendingStoreInvitations {
      id
      storeId
      storeName
      role
      status
      expiresAt
      token
    }
  }
`;

export const DECLINE_STORE_INVITATION = gql`
  mutation DeclineStoreInvitation($token: String!) {
    declineStoreInvitation(token: $token)
  }
`;

export const INVITE_STORE_MEMBER = gql`
  mutation InviteStoreMember($input: InviteStoreMemberInput!) {
    inviteStoreMember(input: $input) {
      id
      storeId
      email
      role
      status
      expiresAt
    }
  }
`;

export const UPDATE_STORE_MEMBER_ROLE = gql`
  mutation UpdateStoreMemberRole($input: UpdateStoreMemberRoleInput!) {
    updateStoreMemberRole(input: $input) {
      id
      storeId
      userId
      role
      email
      fullName
    }
  }
`;

export const REMOVE_STORE_MEMBER = gql`
  mutation RemoveStoreMember($memberId: String!, $storeId: String) {
    removeStoreMember(memberId: $memberId, storeId: $storeId)
  }
`;

export const REVOKE_STORE_INVITATION = gql`
  mutation RevokeStoreInvitation($invitationId: String!) {
    revokeStoreInvitation(invitationId: $invitationId) {
      id
      status
    }
  }
`;

export const ACCEPT_STORE_INVITATION = gql`
  mutation AcceptStoreInvitation($token: String!) {
    acceptStoreInvitation(token: $token) {
      id
      storeId
      userId
      role
      email
      fullName
    }
  }
`;

export const GET_STORE_INVITATION_BY_TOKEN = gql`
  query GetStoreInvitationByToken($token: String!) {
    getStoreInvitationByToken(token: $token) {
      storeName
      email
      role
      expiresAt
      userExists
    }
  }
`;

export const ACCEPT_STORE_MEMBER_INVITATION = gql`
  mutation AcceptStoreMemberInvitation($input: AcceptStoreMemberInvitationInput!) {
    acceptStoreMemberInvitation(input: $input) {
      tokens {
        accessToken
        refreshToken
      }
      user {
        id
        email
        fullName
        role
        emailVerified
      }
    }
  }
`;

export const STORE_DETAIL_QUERY = gql`
  query StoreDetail($id: String!) {
    store(id: $id) {
      id
      name
      slug
      description
      logoUrl
      bannerUrl
      status
      contactPhone
      contactEmail
      address
      bankAccountName
      bankAccountNumber
      bankName
    }
  }
`;

export const UPDATE_STORE = gql`
  mutation UpdateStore($input: UpdateStoreSettingsInput!) {
    updateStore(input: $input) {
      id
      name
      slug
      description
      logoUrl
      bannerUrl
      status
      contactPhone
      contactEmail
      address
    }
  }
`;

export const UPDATE_STORE_PAYOUT = gql`
  mutation UpdateStorePayout($input: UpdateStorePayoutInput!) {
    updateStorePayout(input: $input) {
      id
      bankAccountName
      bankAccountNumber
      bankName
      bankCode
      bankAccountVerificationStatus
      bankAccountRejectionReason
    }
  }
`;

export const MY_STORE_QUERY = gql`
  query MyStore {
    myStore {
      id
      name
      slug
      description
      logoUrl
      bannerUrl
      status
      contactPhone
      contactEmail
      address
      bankAccountName
      bankAccountNumber
      bankName
      bankCode
      bankAccountVerificationStatus
      bankAccountRejectionReason
    }
  }
`;

export const UPDATE_USER_PROFILE = gql`
  mutation UpdateUserProfile($input: UpdateUserProfileInput!) {
    updateUserProfile(input: $input) {
      id
      email
      fullName
      role
      storeId
      profilePhotoUrl
      availablePortals
    }
  }
`;

export const CHANGE_PASSWORD = gql`
  mutation ChangePassword($input: ChangePasswordInput!) {
    changePassword(input: $input) {
      message
    }
  }
`;

const PROMOTION_FIELDS = `
  id
  storeId
  code
  name
  description
  type
  scope
  discountValue
  minPurchaseAmount
  maxDiscountAmount
  usageLimit
  usagePerCustomer
  usageCount
  isActive
  autoApply
  showInPromotionList
  priority
  conditions
  startsAt
  expiresAt
  createdAt
`;

const LIST_PAGINATION_FIELDS = `
  page
  limit
  total
  totalPages
`;

export const PLATFORM_PROMOTIONS_QUERY = gql`
  query PlatformPromotions($page: Int!, $limit: Int!) {
    platformPromotions(page: $page, limit: $limit) {
      items {
        ${PROMOTION_FIELDS}
      }
      pagination {
        ${LIST_PAGINATION_FIELDS}
      }
    }
  }
`;

export const PROMOTION_QUERY = gql`
  query Promotion($id: String!) {
    promotion(id: $id) {
      ${PROMOTION_FIELDS}
    }
  }
`;

export const CREATE_PROMOTION = gql`
  mutation CreatePromotion($input: CreatePromotionInput!) {
    createPromotion(input: $input) {
      ${PROMOTION_FIELDS}
    }
  }
`;

export const UPDATE_PROMOTION = gql`
  mutation UpdatePromotion($id: String!, $input: UpdatePromotionInput!) {
    updatePromotion(id: $id, input: $input) {
      ${PROMOTION_FIELDS}
    }
  }
`;

export const DELETE_PROMOTION = gql`
  mutation DeletePromotion($id: String!) {
    deletePromotion(id: $id)
  }
`;

export const TOGGLE_PROMOTION = gql`
  mutation TogglePromotion($id: String!, $isActive: Boolean!) {
    togglePromotion(id: $id, isActive: $isActive) {
      ${PROMOTION_FIELDS}
    }
  }
`;

export const REGISTER_VENDOR = gql`
  mutation RegisterVendor($input: RegisterVendorInput!) {
    registerVendor(input: $input) {
      tokens {
        accessToken
        refreshToken
      }
      user {
        id
        email
        fullName
        role
        emailVerified
        availablePortals
      }
    }
  }
`;

const STORE_REQUEST_FIELDS = `
  id
  vendorUserId
  storeName
  description
  contactPhone
  contactEmail
  address
  logoUrl
  status
  rejectionReason
  createdStoreId
  createdAt
  updatedAt
`;

export const MY_STORE_REQUESTS_QUERY = gql`
  query MyStoreRequests {
    myStoreRequests {
      ${STORE_REQUEST_FIELDS}
    }
  }
`;

export const PENDING_STORE_REQUESTS_QUERY = gql`
  query PendingStoreRequests {
    pendingStoreRequests {
      ${STORE_REQUEST_FIELDS}
    }
  }
`;

export const PENDING_STORE_REQUEST_IDS_QUERY = gql`
  query PendingStoreRequestIds {
    pendingStoreRequests {
      id
    }
  }
`;

export const ADMIN_STORE_REQUESTS_QUERY = gql`
  query AdminStoreRequests {
    adminStoreRequests {
      ${STORE_REQUEST_FIELDS}
    }
  }
`;

export const SUBMIT_STORE_REQUEST = gql`
  mutation SubmitStoreRequest($input: SubmitStoreRequestInput!) {
    submitStoreRequest(input: $input) {
      ${STORE_REQUEST_FIELDS}
    }
  }
`;

export const APPROVE_STORE_REQUEST = gql`
  mutation ApproveStoreRequest($id: String!) {
    approveStoreRequest(id: $id) {
      ${STORE_REQUEST_FIELDS}
    }
  }
`;

export const REJECT_STORE_REQUEST = gql`
  mutation RejectStoreRequest($input: RejectStoreRequestInput!) {
    rejectStoreRequest(input: $input) {
      ${STORE_REQUEST_FIELDS}
    }
  }
`;

const STORE_REACTIVATION_REQUEST_FIELDS = `
  id
  storeId
  storeName
  submittedByUserId
  submittedByFullName
  submittedByEmail
  title
  content
  status
  reviewNote
  images {
    id
    imageUrl
    sortOrder
  }
  createdAt
  updatedAt
  reviewedAt
`;

export const STORE_REACTIVATION_REQUESTS_QUERY = gql`
  query StoreReactivationRequests($storeId: String!) {
    storeReactivationRequests(storeId: $storeId) {
      ${STORE_REACTIVATION_REQUEST_FIELDS}
    }
  }
`;

export const ADMIN_STORE_REACTIVATION_REQUESTS_QUERY = gql`
  query AdminStoreReactivationRequests($status: String) {
    adminStoreReactivationRequests(status: $status) {
      ${STORE_REACTIVATION_REQUEST_FIELDS}
    }
  }
`;

export const SUBMIT_STORE_REACTIVATION_REQUEST = gql`
  mutation SubmitStoreReactivationRequest($input: SubmitStoreReactivationRequestInput!) {
    submitStoreReactivationRequest(input: $input) {
      ${STORE_REACTIVATION_REQUEST_FIELDS}
    }
  }
`;

export const APPROVE_STORE_REACTIVATION_REQUEST = gql`
  mutation ApproveStoreReactivationRequest($id: String!) {
    approveStoreReactivationRequest(id: $id) {
      ${STORE_REACTIVATION_REQUEST_FIELDS}
    }
  }
`;

export const REJECT_STORE_REACTIVATION_REQUEST = gql`
  mutation RejectStoreReactivationRequest($input: RejectStoreReactivationRequestInput!) {
    rejectStoreReactivationRequest(input: $input) {
      ${STORE_REACTIVATION_REQUEST_FIELDS}
    }
  }
`;

const ADMIN_STORE_FIELDS = `
  id
  name
  slug
  description
  logoUrl
  bannerUrl
  status
  contactPhone
  contactEmail
  address
  ownerId
  ownerEmail
  ownerFullName
  createdAt
  commissionRate
  bankAccountName
  bankAccountNumber
  bankName
  bankCode
  bankAccountVerificationStatus
  bankAccountRejectionReason
`;

export const ADMIN_STORES_QUERY = gql`
  query AdminStores($page: Int!, $limit: Int!, $search: String, $status: String, $sort: String) {
    adminStores(page: $page, limit: $limit, search: $search, status: $status, sort: $sort) {
      items {
        ${ADMIN_STORE_FIELDS}
      }
      pagination {
        ${LIST_PAGINATION_FIELDS}
      }
    }
  }
`;

export const ADMIN_STORE_QUERY = gql`
  query AdminStore($id: String!) {
    adminStore(id: $id) {
      ${ADMIN_STORE_FIELDS}
    }
  }
`;

export const CREATE_STORE_AS_ADMIN = gql`
  mutation CreateStoreAsAdmin($input: CreateStoreAsAdminInput!) {
    createStoreAsAdmin(input: $input) {
      ${ADMIN_STORE_FIELDS}
    }
  }
`;

export const UPDATE_STORE_AS_ADMIN = gql`
  mutation UpdateStoreAsAdmin($input: UpdateStoreAsAdminInput!) {
    updateStoreAsAdmin(input: $input) {
      ${ADMIN_STORE_FIELDS}
    }
  }
`;

export const VERIFY_STORE_BANK_ACCOUNT = gql`
  mutation VerifyStoreBankAccount($storeId: String!) {
    verifyStoreBankAccount(storeId: $storeId) {
      ${ADMIN_STORE_FIELDS}
    }
  }
`;

export const REJECT_STORE_BANK_ACCOUNT = gql`
  mutation RejectStoreBankAccount($storeId: String!, $reason: String!) {
    rejectStoreBankAccount(storeId: $storeId, reason: $reason) {
      ${ADMIN_STORE_FIELDS}
    }
  }
`;

const ADMIN_VENDOR_FIELDS = `
  id
  email
  fullName
  role
  isActive
  lastLoginAt
  createdAt
  stores {
    id
    name
    slug
    status
  }
`;

const ADMIN_VENDOR_LIST_FIELDS = `
  id
  email
  fullName
  role
  isActive
  lastLoginAt
  createdAt
  storeCount
`;

const ADMIN_VENDOR_INSIGHTS_FIELDS = `
  storeCount
  membershipCount
  totalRevenue
  orderCount
  averageOrderValue
  lastOrderAt
  lastActivityAt
  memberships {
    storeId
    storeName
    storeSlug
    storeStatus
    role
    joinedAt
  }
  activities {
    kind
    occurredAt
    storeId
    storeName
    orderNumber
  }
  recentOrders {
    id
    orderNumber
    status
    total
    createdAt
    items {
      productName
      quantity
      unitPrice
      subtotal
    }
  }
`;

export const ADMIN_VENDORS_QUERY = gql`
  query AdminVendors($page: Int!, $limit: Int!, $search: String, $status: String, $sort: String) {
    adminVendors(page: $page, limit: $limit, search: $search, status: $status, sort: $sort) {
      items {
        ${ADMIN_VENDOR_LIST_FIELDS}
      }
      pagination {
        ${LIST_PAGINATION_FIELDS}
      }
    }
  }
`;

export const ADMIN_VENDOR_QUERY = gql`
  query AdminVendor($id: String!) {
    adminVendor(id: $id) {
      ${ADMIN_VENDOR_FIELDS}
    }
  }
`;

export const ADMIN_VENDOR_DETAIL_QUERY = gql`
  query AdminVendorDetail($id: String!) {
    adminVendorDetail(id: $id) {
      ${ADMIN_VENDOR_FIELDS}
      emailVerified
      insights {
        ${ADMIN_VENDOR_INSIGHTS_FIELDS}
      }
    }
  }
`;

export const UPDATE_VENDOR_AS_ADMIN = gql`
  mutation UpdateVendorAsAdmin($input: UpdateVendorAsAdminInput!) {
    updateVendorAsAdmin(input: $input) {
      ${ADMIN_VENDOR_FIELDS}
    }
  }
`;

export const ADMIN_TRIGGER_VENDOR_PASSWORD_RESET = gql`
  mutation AdminTriggerVendorPasswordReset($vendorId: String!) {
    adminTriggerVendorPasswordReset(vendorId: $vendorId) {
      message
    }
  }
`;

export const ADMIN_RESEND_VENDOR_EMAIL_VERIFICATION = gql`
  mutation AdminResendVendorEmailVerification($vendorId: String!) {
    adminResendVendorEmailVerification(vendorId: $vendorId) {
      message
    }
  }
`;

export const ADMIN_VERIFY_VENDOR_EMAIL = gql`
  mutation AdminVerifyVendorEmail($vendorId: String!) {
    adminVerifyVendorEmail(vendorId: $vendorId) {
      message
    }
  }
`;

export const VERIFY_EMAIL = gql`
  mutation VerifyEmail($input: VerifyEmailInput!) {
    verifyEmail(input: $input) {
      message
    }
  }
`;

export const RESEND_EMAIL_VERIFICATION = gql`
  mutation ResendEmailVerification {
    resendEmailVerification {
      message
    }
  }
`;

export const INVITE_VENDOR = gql`
  mutation InviteVendor($input: InviteVendorInput!) {
    inviteVendor(input: $input) {
      id
      email
      status
      token
      expiresAt
    }
  }
`;

export const PENDING_VENDOR_INVITATIONS_QUERY = gql`
  query PendingVendorInvitations {
    pendingVendorInvitations {
      id
      email
      status
      token
      expiresAt
    }
  }
`;

export const PENDING_VENDOR_INVITATION_IDS_QUERY = gql`
  query PendingVendorInvitationIds {
    pendingVendorInvitations {
      id
    }
  }
`;

export const PENDING_TAXONOMY_IDS_QUERY = gql`
  query PendingTaxonomyIds {
    pendingCategories {
      id
    }
    pendingTags {
      id
    }
    pendingPetTypes {
      id
    }
    pendingBrands {
      id
    }
  }
`;

export const MY_PENDING_VENDOR_INVITATIONS_QUERY = gql`
  query MyPendingVendorInvitations {
    myPendingVendorInvitations {
      id
      email
      status
      token
      expiresAt
    }
  }
`;

export const GET_VENDOR_INVITATION_BY_TOKEN = gql`
  query GetVendorInvitationByToken($token: String!) {
    getVendorInvitationByToken(token: $token) {
      email
      status
      expiresAt
      userExists
    }
  }
`;

export const ACCEPT_VENDOR_INVITATION_EXISTING = gql`
  mutation AcceptVendorInvitationAsExistingUser($token: String!) {
    acceptVendorInvitationAsExistingUser(token: $token) {
      tokens {
        accessToken
        refreshToken
      }
      user {
        id
        email
        fullName
        role
        storeId
        profilePhotoUrl
        emailVerified
        availablePortals
      }
    }
  }
`;

export const ACCEPT_VENDOR_INVITATION = gql`
  mutation AcceptVendorInvitation($input: AcceptVendorInvitationInput!) {
    acceptVendorInvitation(input: $input) {
      tokens {
        accessToken
        refreshToken
      }
      user {
        id
        email
        fullName
        role
        emailVerified
        availablePortals
      }
    }
  }
`;

export const STORE_PRODUCT_REVIEWS_QUERY = gql`
  query StoreProductReviews(
    $storeId: String!
    $page: Int
    $limit: Int
    $replyFilter: String
    $ratingFilter: String
  ) {
    storeProductReviews(
      storeId: $storeId
      page: $page
      limit: $limit
      replyFilter: $replyFilter
      ratingFilter: $ratingFilter
    ) {
      items {
        id
        productId
        productName
        productSlug
        productImageUrl
        rating
        comment
        createdAt
        customerId
        customerName
        customerProfilePhotoUrl
        reply {
          id
          body
          createdAt
          updatedAt
        }
        images {
          id
          url
        }
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const CREATE_REVIEW_REPLY_MUTATION = gql`
  mutation CreateReviewReply($input: CreateReviewReplyInput!) {
    createReviewReply(input: $input) {
      id
      body
      createdAt
      updatedAt
    }
  }
`;

export const UPDATE_REVIEW_REPLY_MUTATION = gql`
  mutation UpdateReviewReply($input: UpdateReviewReplyInput!) {
    updateReviewReply(input: $input) {
      id
      body
      createdAt
      updatedAt
    }
  }
`;

export const PENDING_IMPORTED_REVIEWS_QUERY = gql`
  query PendingImportedReviews($page: Int, $limit: Int) {
    pendingImportedReviews(page: $page, limit: $limit) {
      items {
        id
        productId
        productName
        productSlug
        rating
        comment
        status
        source
        customerName
        createdAt
        images {
          id
          url
        }
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const APPROVE_REVIEW_MUTATION = gql`
  mutation ApproveReview($id: String!) {
    approveReview(id: $id) {
      id
      status
      customerName
    }
  }
`;

export const APPROVE_REVIEWS_MUTATION = gql`
  mutation ApproveReviews($ids: [String!]!) {
    approveReviews(ids: $ids) {
      approvedCount
      failedCount
      approvedIds
      failures {
        reviewId
        code
        message
      }
    }
  }
`;

export const PENDING_IMPORTED_REVIEW_IDS_QUERY = gql`
  query PendingImportedReviewIds {
    pendingImportedReviewIds {
      ids
      total
    }
  }
`;

export const REJECT_REVIEW_MUTATION = gql`
  mutation RejectReview($id: String!) {
    rejectReview(id: $id) {
      id
      status
      customerName
    }
  }
`;

export const STORE_REVIEW_SUMMARY_QUERY = gql`
  query StoreReviewSummary($storeId: String!) {
    storeReviewSummary(storeId: $storeId) {
      averageRating
      totalCount
      rating5Count
      rating4Count
      rating3Count
      rating2Count
      rating1Count
      productBreakdown {
        productId
        productName
        averageRating
        reviewCount
      }
    }
  }
`;

const SHIPPING_PROVIDER_FIELDS = `
  id
  name
  isActive
  createdAt
  updatedAt
`;

const STORE_SHIPPING_OPTION_FIELDS = `
  id
  storeId
  name
  description
  price
  sortOrder
  isActive
  providerId
`;

export const SHIPPING_PROVIDERS_QUERY = gql`
  query ShippingProviders($includeInactive: Boolean) {
    shippingProviders(includeInactive: $includeInactive) {
      ${SHIPPING_PROVIDER_FIELDS}
    }
  }
`;

export const MY_STORE_SHIPPING_OPTIONS_QUERY = gql`
  query MyStoreShippingOptions {
    myStoreShippingOptions {
      ${STORE_SHIPPING_OPTION_FIELDS}
    }
  }
`;

export const ADMIN_STORE_SHIPPING_OPTIONS_QUERY = gql`
  query AdminStoreShippingOptions($storeId: String!) {
    adminStoreShippingOptions(storeId: $storeId) {
      ${STORE_SHIPPING_OPTION_FIELDS}
    }
  }
`;

export const CREATE_SHIPPING_PROVIDER = gql`
  mutation CreateShippingProvider($input: CreateShippingProviderInput!) {
    createShippingProvider(input: $input) {
      ${SHIPPING_PROVIDER_FIELDS}
    }
  }
`;

export const UPDATE_SHIPPING_PROVIDER = gql`
  mutation UpdateShippingProvider($id: String!, $input: UpdateShippingProviderInput!) {
    updateShippingProvider(id: $id, input: $input) {
      ${SHIPPING_PROVIDER_FIELDS}
    }
  }
`;

export const DELETE_SHIPPING_PROVIDER = gql`
  mutation DeleteShippingProvider($id: String!) {
    deleteShippingProvider(id: $id)
  }
`;

export const CREATE_SHIPPING_OPTION = gql`
  mutation CreateShippingOption($input: CreateShippingOptionInput!) {
    createShippingOption(input: $input) {
      ${STORE_SHIPPING_OPTION_FIELDS}
    }
  }
`;

export const UPDATE_SHIPPING_OPTION = gql`
  mutation UpdateShippingOption($id: String!, $input: UpdateShippingOptionInput!) {
    updateShippingOption(id: $id, input: $input) {
      ${STORE_SHIPPING_OPTION_FIELDS}
    }
  }
`;

export const DELETE_SHIPPING_OPTION = gql`
  mutation DeleteShippingOption($id: String!) {
    deleteShippingOption(id: $id)
  }
`;

export const ADMIN_CREATE_STORE_SHIPPING_OPTION = gql`
  mutation AdminCreateStoreShippingOption(
    $storeId: String!
    $input: CreateShippingOptionInput!
  ) {
    adminCreateStoreShippingOption(storeId: $storeId, input: $input) {
      ${STORE_SHIPPING_OPTION_FIELDS}
    }
  }
`;

export const ADMIN_UPDATE_STORE_SHIPPING_OPTION = gql`
  mutation AdminUpdateStoreShippingOption(
    $id: String!
    $input: UpdateShippingOptionInput!
  ) {
    adminUpdateStoreShippingOption(id: $id, input: $input) {
      ${STORE_SHIPPING_OPTION_FIELDS}
    }
  }
`;

export const ADMIN_DELETE_STORE_SHIPPING_OPTION = gql`
  mutation AdminDeleteStoreShippingOption($id: String!) {
    adminDeleteStoreShippingOption(id: $id)
  }
`;

const PLATFORM_BANNER_FIELDS = `
  id
  title
  imageUrl
  mobileImageUrl
  linkUrl
  sortOrder
  isActive
  startsAt
  endsAt
`;

export const ALL_PLATFORM_BANNERS_QUERY = gql`
  query AllPlatformBanners {
    allPlatformBanners {
      ${PLATFORM_BANNER_FIELDS}
    }
  }
`;

export const CREATE_PLATFORM_BANNER = gql`
  mutation CreatePlatformBanner($input: CreatePlatformBannerInput!) {
    createPlatformBanner(input: $input) {
      ${PLATFORM_BANNER_FIELDS}
    }
  }
`;

export const UPDATE_PLATFORM_BANNER = gql`
  mutation UpdatePlatformBanner($input: UpdatePlatformBannerInput!) {
    updatePlatformBanner(input: $input) {
      ${PLATFORM_BANNER_FIELDS}
    }
  }
`;

export const DELETE_PLATFORM_BANNER = gql`
  mutation DeletePlatformBanner($id: String!) {
    deletePlatformBanner(id: $id)
  }
`;

export const REORDER_PLATFORM_BANNERS = gql`
  mutation ReorderPlatformBanners($ids: [ID!]!) {
    reorderPlatformBanners(ids: $ids) {
      ${PLATFORM_BANNER_FIELDS}
    }
  }
`;

const PLATFORM_SPONSOR_FIELDS = `
  id
  name
  imageUrl
  linkUrl
  sortOrder
  isActive
  startsAt
  endsAt
`;

export const ALL_PLATFORM_SPONSORS_QUERY = gql`
  query AllPlatformSponsors {
    allPlatformSponsors {
      ${PLATFORM_SPONSOR_FIELDS}
    }
  }
`;

export const CREATE_PLATFORM_SPONSOR = gql`
  mutation CreatePlatformSponsor($input: CreatePlatformSponsorInput!) {
    createPlatformSponsor(input: $input) {
      ${PLATFORM_SPONSOR_FIELDS}
    }
  }
`;

export const UPDATE_PLATFORM_SPONSOR = gql`
  mutation UpdatePlatformSponsor($input: UpdatePlatformSponsorInput!) {
    updatePlatformSponsor(input: $input) {
      ${PLATFORM_SPONSOR_FIELDS}
    }
  }
`;

export const DELETE_PLATFORM_SPONSOR = gql`
  mutation DeletePlatformSponsor($id: String!) {
    deletePlatformSponsor(id: $id)
  }
`;

export const REORDER_PLATFORM_SPONSORS = gql`
  mutation ReorderPlatformSponsors($ids: [ID!]!) {
    reorderPlatformSponsors(ids: $ids) {
      ${PLATFORM_SPONSOR_FIELDS}
    }
  }
`;

const PLATFORM_AD_FIELDS = `
  id
  title
  imageUrl
  linkUrl
  sortOrder
  isActive
  startsAt
  endsAt
`;

export const ALL_PLATFORM_ADS_QUERY = gql`
  query AllPlatformAds {
    allPlatformAds {
      ${PLATFORM_AD_FIELDS}
    }
  }
`;

export const CREATE_PLATFORM_AD = gql`
  mutation CreatePlatformAd($input: CreatePlatformAdInput!) {
    createPlatformAd(input: $input) {
      ${PLATFORM_AD_FIELDS}
    }
  }
`;

export const UPDATE_PLATFORM_AD = gql`
  mutation UpdatePlatformAd($input: UpdatePlatformAdInput!) {
    updatePlatformAd(input: $input) {
      ${PLATFORM_AD_FIELDS}
    }
  }
`;

export const DELETE_PLATFORM_AD = gql`
  mutation DeletePlatformAd($id: String!) {
    deletePlatformAd(id: $id)
  }
`;

const LOGIN_PAGE_IMAGES_FIELDS = `
  desktopImageUrl
  mobileImageUrl
  altText
`;

export const LOGIN_PAGE_IMAGES_QUERY = gql`
  query LoginPageImages {
    loginPageImages {
      ${LOGIN_PAGE_IMAGES_FIELDS}
    }
  }
`;

export const UPDATE_LOGIN_PAGE_IMAGES = gql`
  mutation UpdateLoginPageImages($input: UpdateLoginPageImagesInput!) {
    updateLoginPageImages(input: $input) {
      ${LOGIN_PAGE_IMAGES_FIELDS}
    }
  }
`;

export const CLEAR_LOGIN_PAGE_DESKTOP_IMAGE = gql`
  mutation ClearLoginPageDesktopImage {
    clearLoginPageDesktopImage {
      ${LOGIN_PAGE_IMAGES_FIELDS}
    }
  }
`;

export const CLEAR_LOGIN_PAGE_MOBILE_IMAGE = gql`
  mutation ClearLoginPageMobileImage {
    clearLoginPageMobileImage {
      ${LOGIN_PAGE_IMAGES_FIELDS}
    }
  }
`;

const BANK_TRANSFER_DETAILS_FIELDS = `
  bankName
  accountName
  accountNumber
  branchName
`;

const BANK_TRANSFER_SETTINGS_FIELDS = `
  enabled
  ${BANK_TRANSFER_DETAILS_FIELDS}
`;

export const BANK_TRANSFER_SETTINGS_QUERY = gql`
  query BankTransferSettings {
    bankTransferSettings {
      ${BANK_TRANSFER_SETTINGS_FIELDS}
    }
  }
`;

export const UPDATE_BANK_TRANSFER_DETAILS = gql`
  mutation UpdateBankTransferDetails($input: UpdateBankTransferDetailsInput!) {
    updateBankTransferDetails(input: $input) {
      ${BANK_TRANSFER_SETTINGS_FIELDS}
    }
  }
`;

export const STOREFRONT_MAINTENANCE_QUERY = gql`
  query StorefrontMaintenance {
    storefrontMaintenance {
      enabled
      reason
      customMessage
      untilAt
    }
  }
`;

export const UPDATE_STOREFRONT_MAINTENANCE = gql`
  mutation UpdateStorefrontMaintenance($input: UpdateStorefrontMaintenanceInput!) {
    updateStorefrontMaintenance(input: $input) {
      enabled
      reason
      customMessage
      untilAt
    }
  }
`;

const ADMIN_TEAM_MEMBER_FIELDS = `
  id
  email
  fullName
  isActive
  role
  createdAt
`;

const ADMIN_INVITATION_FIELDS = `
  id
  email
  status
  role
  expiresAt
`;

export const ADMIN_TEAM_MEMBERS_QUERY = gql`
  query AdminTeamMembers {
    adminTeamMembers {
      ${ADMIN_TEAM_MEMBER_FIELDS}
    }
  }
`;

export const PENDING_ADMIN_INVITATIONS_QUERY = gql`
  query PendingAdminInvitations {
    pendingAdminInvitations {
      ${ADMIN_INVITATION_FIELDS}
    }
  }
`;

export const INVITE_ADMIN = gql`
  mutation InviteAdmin($input: InviteAdminInput!) {
    inviteAdmin(input: $input) {
      ${ADMIN_INVITATION_FIELDS}
    }
  }
`;

export const REVOKE_ADMIN_INVITATION = gql`
  mutation RevokeAdminInvitation($invitationId: String!) {
    revokeAdminInvitation(invitationId: $invitationId) {
      ${ADMIN_INVITATION_FIELDS}
    }
  }
`;

export const SET_ADMIN_ACTIVE = gql`
  mutation SetAdminActive($userId: String!, $isActive: Boolean!) {
    setAdminActive(userId: $userId, isActive: $isActive) {
      ${ADMIN_TEAM_MEMBER_FIELDS}
    }
  }
`;

export const REMOVE_ADMIN_MEMBER = gql`
  mutation RemoveAdminMember($userId: String!) {
    removeAdminMember(userId: $userId)
  }
`;

export const MY_PENDING_ADMIN_INVITATIONS_QUERY = gql`
  query MyPendingAdminInvitations {
    myPendingAdminInvitations {
      id
      email
      role
      token
      expiresAt
    }
  }
`;

export const ADMIN_INVITATION_BY_TOKEN_QUERY = gql`
  query GetAdminInvitationByToken($token: String!) {
    getAdminInvitationByToken(token: $token) {
      ${ADMIN_INVITATION_FIELDS}
      userExists
    }
  }
`;

export const ACCEPT_ADMIN_INVITATION_EXISTING = gql`
  mutation AcceptAdminInvitationAsExistingUser($token: String!) {
    acceptAdminInvitationAsExistingUser(token: $token) {
      tokens {
        accessToken
        refreshToken
      }
      user {
        id
        email
        fullName
        role
        storeId
        profilePhotoUrl
        emailVerified
        availablePortals
      }
    }
  }
`;

export const ACCEPT_ADMIN_INVITATION = gql`
  mutation AcceptAdminInvitation($input: AcceptAdminInvitationInput!) {
    acceptAdminInvitation(input: $input) {
      tokens {
        accessToken
        refreshToken
      }
      user {
        id
        email
        fullName
        role
        emailVerified
        availablePortals
      }
    }
  }
`;

export const REQUEST_PASSWORD_RESET = gql`
  mutation RequestPasswordReset($input: RequestPasswordResetInput!) {
    requestPasswordReset(input: $input) {
      message
    }
  }
`;

export const RESET_PASSWORD = gql`
  mutation ResetPassword($input: ResetPasswordInput!) {
    resetPassword(input: $input) {
      message
    }
  }
`;

export const PASSWORD_RESET_TOKEN_STATUS_QUERY = gql`
  query GetPasswordResetTokenStatus($token: String!) {
    getPasswordResetTokenStatus(token: $token) {
      valid
      status
    }
  }
`;

export const UPLOAD_IMAGE = gql`
  mutation UploadImage($base64: String!, $folder: String) {
    uploadImage(base64: $base64, folder: $folder) {
      url
      key
    }
  }
`;

const ADMIN_CUSTOMER_INSIGHTS_FIELDS = `
  totalSpent
  orderCount
  averageOrderValue
  lastOrderAt
  addressCount
  favoriteCount
  recentOrders {
    id
    orderNumber
    status
    total
    createdAt
    items {
      productName
      quantity
      unitPrice
      subtotal
    }
  }
`;

const ADMIN_CUSTOMER_FIELDS = `
  id
  phone
  fullName
  email
  dateOfBirth
  isVerified
  isActive
  isGuest
  lastLoginAt
  createdAt
  updatedAt
`;

const VENDOR_CUSTOMER_INSIGHTS_FIELDS = `
  totalSpent
  orderCount
  averageOrderValue
  lastOrderAt
  favoriteCount
  reviewCount
  recentOrders {
    id
    orderNumber
    status
    total
    createdAt
    items {
      productName
      quantity
      unitPrice
      subtotal
    }
  }
  recentReviews {
    id
    productName
    rating
    comment
    createdAt
  }
  favoriteProducts {
    productName
    createdAt
  }
`;

const VENDOR_CUSTOMER_FIELDS = `
  id
  phone
  fullName
  email
  isVerified
  isGuest
  lastLoginAt
  createdAt
`;

export const ADMIN_CUSTOMERS_QUERY = gql`
  query AdminCustomers($page: Int!, $limit: Int!, $search: String) {
    adminCustomers(page: $page, limit: $limit, search: $search) {
      items {
        ${ADMIN_CUSTOMER_FIELDS}
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const ADMIN_CUSTOMER_QUERY = gql`
  query AdminCustomer($id: String!) {
    adminCustomer(id: $id) {
      ${ADMIN_CUSTOMER_FIELDS}
    }
  }
`;

export const ADMIN_CUSTOMER_DETAIL_QUERY = gql`
  query AdminCustomerDetail($id: String!) {
    adminCustomerDetail(id: $id) {
      ${ADMIN_CUSTOMER_FIELDS}
      insights {
        ${ADMIN_CUSTOMER_INSIGHTS_FIELDS}
      }
    }
  }
`;

export const UPDATE_CUSTOMER_AS_ADMIN = gql`
  mutation UpdateCustomerAsAdmin($input: UpdateCustomerAsAdminInput!) {
    updateCustomerAsAdmin(input: $input) {
      ${ADMIN_CUSTOMER_FIELDS}
    }
  }
`;

export const SET_CUSTOMER_ACTIVE = gql`
  mutation SetCustomerActive($id: String!, $isActive: Boolean!) {
    setCustomerActive(id: $id, isActive: $isActive) {
      ${ADMIN_CUSTOMER_FIELDS}
    }
  }
`;

export const VERIFY_CUSTOMER_PHONE_AS_ADMIN = gql`
  mutation VerifyCustomerPhoneAsAdmin($id: String!) {
    verifyCustomerPhoneAsAdmin(id: $id) {
      ${ADMIN_CUSTOMER_FIELDS}
    }
  }
`;

export const ADMIN_CUSTOMER_ADDRESS_FIELDS = `
  id
  label
  fullName
  phone
  addressLine1
  addressLine2
  tumbon
  amphoe
  province
  postalCode
  isDefault
`;

export const ADMIN_CUSTOMER_ADDRESSES_QUERY = gql`
  query AdminCustomerAddresses($customerId: String!) {
    adminCustomerAddresses(customerId: $customerId) {
      ${ADMIN_CUSTOMER_ADDRESS_FIELDS}
    }
  }
`;

export const CREATE_CUSTOMER_ADDRESS_AS_ADMIN = gql`
  mutation CreateCustomerAddressAsAdmin($customerId: String!, $input: CreateAddressInput!) {
    createCustomerAddressAsAdmin(customerId: $customerId, input: $input) {
      ${ADMIN_CUSTOMER_ADDRESS_FIELDS}
    }
  }
`;

export const UPDATE_CUSTOMER_ADDRESS_AS_ADMIN = gql`
  mutation UpdateCustomerAddressAsAdmin(
    $customerId: String!
    $id: String!
    $input: UpdateAddressInput!
  ) {
    updateCustomerAddressAsAdmin(customerId: $customerId, id: $id, input: $input) {
      ${ADMIN_CUSTOMER_ADDRESS_FIELDS}
    }
  }
`;

export const DELETE_CUSTOMER_ADDRESS_AS_ADMIN = gql`
  mutation DeleteCustomerAddressAsAdmin($customerId: String!, $id: String!) {
    deleteCustomerAddressAsAdmin(customerId: $customerId, id: $id)
  }
`;

export const SET_CUSTOMER_DEFAULT_ADDRESS_AS_ADMIN = gql`
  mutation SetCustomerDefaultAddressAsAdmin($customerId: String!, $id: String!) {
    setCustomerDefaultAddressAsAdmin(customerId: $customerId, id: $id) {
      ${ADMIN_CUSTOMER_ADDRESS_FIELDS}
    }
  }
`;

export const VENDOR_CUSTOMERS_QUERY = gql`
  query VendorCustomers($page: Int!, $limit: Int!, $search: String) {
    vendorCustomers(page: $page, limit: $limit, search: $search) {
      items {
        ${VENDOR_CUSTOMER_FIELDS}
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const VENDOR_CUSTOMER_QUERY = gql`
  query VendorCustomer($id: String!) {
    vendorCustomer(id: $id) {
      ${VENDOR_CUSTOMER_FIELDS}
    }
  }
`;

export const VENDOR_CUSTOMER_DETAIL_QUERY = gql`
  query VendorCustomerDetail($id: String!) {
    vendorCustomerDetail(id: $id) {
      ${VENDOR_CUSTOMER_FIELDS}
      insights {
        ${VENDOR_CUSTOMER_INSIGHTS_FIELDS}
      }
    }
  }
`;

export const STORE_API_KEYS_QUERY = gql`
  query StoreApiKeys($storeId: String!) {
    storeApiKeys(storeId: $storeId) {
      id
      name
      keyPrefix
      createdAt
      lastUsedAt
      revokedAt
    }
  }
`;

export const CREATE_STORE_API_KEY = gql`
  mutation CreateStoreApiKey($storeId: String!, $name: String!) {
    createStoreApiKey(storeId: $storeId, name: $name) {
      apiKey {
        id
        name
        keyPrefix
        createdAt
        lastUsedAt
      }
      secret
    }
  }
`;

export const REVOKE_STORE_API_KEY = gql`
  mutation RevokeStoreApiKey($storeId: String!, $id: String!) {
    revokeStoreApiKey(storeId: $storeId, id: $id)
  }
`;

// Notification operations
export const NOTIFICATIONS_QUERY = gql`
  query Notifications($unreadOnly: Boolean) {
    notifications(unreadOnly: $unreadOnly) {
      id
      type
      title
      message
      metadata
      isRead
      createdAt
    }
  }
`;

export const UNREAD_COUNT_QUERY = gql`
  query UnreadCount {
    unreadNotificationsCount
  }
`;

export const MARK_NOTIFICATION_READ = gql`
  mutation MarkNotificationRead($id: String!) {
    markNotificationRead(id: $id)
  }
`;

export const MARK_ALL_NOTIFICATIONS_READ = gql`
  mutation MarkAllNotificationsRead {
    markAllNotificationsRead
  }
`;

export const SEARCH_RANKING_WEIGHTS_QUERY = gql`
  query SearchRankingWeights {
    searchRankingWeights {
      text
      prefixBoost
      soldCount
      averageRating
      reviewCount
      personalizationCap
      trigramFallbackThreshold
      trigramMinSimilarity
      rrfK
    }
  }
`;

export const UPDATE_SEARCH_RANKING_WEIGHTS = gql`
  mutation UpdateSearchRankingWeights($input: UpdateSearchRankingWeightsInput!) {
    updateSearchRankingWeights(input: $input) {
      text
      prefixBoost
      soldCount
      averageRating
      reviewCount
      personalizationCap
      trigramFallbackThreshold
      trigramMinSimilarity
      rrfK
    }
  }
`;

export const SEARCH_SYNONYMS_QUERY = gql`
  query SearchSynonyms {
    searchSynonyms {
      id
      terms
      expansion
      isActive
      updatedAt
    }
  }
`;

export const CREATE_SEARCH_SYNONYM = gql`
  mutation CreateSearchSynonym($input: CreateSearchSynonymInput!) {
    createSearchSynonym(input: $input) {
      id
      terms
      expansion
      isActive
      updatedAt
    }
  }
`;

export const UPDATE_SEARCH_SYNONYM = gql`
  mutation UpdateSearchSynonym($id: String!, $input: UpdateSearchSynonymInput!) {
    updateSearchSynonym(id: $id, input: $input) {
      id
      terms
      expansion
      isActive
      updatedAt
    }
  }
`;

export const DELETE_SEARCH_SYNONYM = gql`
  mutation DeleteSearchSynonym($id: String!) {
    deleteSearchSynonym(id: $id)
  }
`;

export const SEARCH_KEYWORD_RULES_QUERY = gql`
  query SearchKeywordRules {
    searchKeywordRules {
      id
      keyword
      matchTerms
      isActive
      updatedAt
    }
  }
`;

export const CREATE_SEARCH_KEYWORD_RULE = gql`
  mutation CreateSearchKeywordRule($input: CreateSearchKeywordRuleInput!) {
    createSearchKeywordRule(input: $input) {
      id
      keyword
      matchTerms
      isActive
      updatedAt
    }
  }
`;

export const UPDATE_SEARCH_KEYWORD_RULE = gql`
  mutation UpdateSearchKeywordRule($id: String!, $input: UpdateSearchKeywordRuleInput!) {
    updateSearchKeywordRule(id: $id, input: $input) {
      id
      keyword
      matchTerms
      isActive
      updatedAt
    }
  }
`;

export const DELETE_SEARCH_KEYWORD_RULE = gql`
  mutation DeleteSearchKeywordRule($id: String!) {
    deleteSearchKeywordRule(id: $id)
  }
`;

export const ADMIN_PRODUCT_SEARCH_KEYWORD_LOOKUP_QUERY = gql`
  query AdminProductSearchKeywordLookup($query: String!, $limit: Int) {
    adminProductSearchKeywordLookup(query: $query, limit: $limit) {
      productId
      productName
      searchKeywords
      searchKeywordsManual
      searchKeywordsExcluded
      searchKeywordsLearned
    }
  }
`;

export const UPDATE_PRODUCT_SEARCH_KEYWORDS = gql`
  mutation UpdateProductSearchKeywords($productId: String!, $keywords: [String!]!) {
    updateProductSearchKeywords(productId: $productId, keywords: $keywords) {
      productId
      productName
      searchKeywords
      searchKeywordsManual
      searchKeywordsExcluded
      searchKeywordsLearned
    }
  }
`;

export const VENDOR_PRODUCT_LEARNED_SEARCH_KEYWORDS_QUERY = gql`
  query VendorProductLearnedSearchKeywords($productId: String!) {
    vendorProductLearnedSearchKeywords(productId: $productId)
  }
`;

export const REAPPLY_SEARCH_KEYWORDS = gql`
  mutation ReapplySearchKeywords {
    reapplySearchKeywords {
      updated
    }
  }
`;

export const SEARCH_ANALYTICS_SUMMARY_QUERY = gql`
  query SearchAnalyticsSummary($fromDate: DateTime, $toDate: DateTime) {
    searchAnalyticsSummary(fromDate: $fromDate, toDate: $toDate) {
      totalSearches
      uniqueQueries
      zeroResultRate
      avgResultsPerQuery
      avgLatencyMs
    }
  }
`;

export const SEARCH_ANALYTICS_TOP_QUERIES_QUERY = gql`
  query SearchAnalyticsTopQueries($fromDate: DateTime, $toDate: DateTime, $limit: Int) {
    searchAnalyticsTopQueries(fromDate: $fromDate, toDate: $toDate, limit: $limit) {
      query
      searchCount
      avgResultCount
    }
  }
`;

export const SEARCH_ANALYTICS_ZERO_RESULT_QUERIES_QUERY = gql`
  query SearchAnalyticsZeroResultQueries($fromDate: DateTime, $toDate: DateTime, $limit: Int) {
    searchAnalyticsZeroResultQueries(fromDate: $fromDate, toDate: $toDate, limit: $limit) {
      query
      searchCount
      avgResultCount
    }
  }
`;

export const SEARCH_ANALYTICS_SUGGESTION_CTR_QUERY = gql`
  query SearchAnalyticsSuggestionCtr($fromDate: DateTime, $toDate: DateTime) {
    searchAnalyticsSuggestionCtr(fromDate: $fromDate, toDate: $toDate) {
      prefixBucket
      impressions
      clicks
      ctr
    }
  }
`;

export const EXPORT_SEARCH_ANALYTICS_CSV_QUERY = gql`
  query ExportSearchAnalyticsCsv($fromDate: DateTime, $toDate: DateTime) {
    exportSearchAnalyticsCsv(fromDate: $fromDate, toDate: $toDate)
  }
`;

export const RESET_SEARCH_ANALYTICS = gql`
  mutation ResetSearchAnalytics {
    resetSearchAnalytics
  }
`;

export const PLATFORM_SETTINGS_FOR_VENDOR_QUERY = gql`
  query PlatformSettingsForVendor {
    platformSettings {
      storefrontUrl
    }
  }
`;

const PAYOUT_SUMMARY_FIELDS = `
  storeId
  grossRevenue
  totalPaidOut
  availableBalance
  pendingPayoutAmount
  minimumPayoutAmount
  canRequestPayout
  productSold
  shippingFees
  commissionAmount
  commissionRate
`;

const PAYOUT_FIELDS = `
  id
  storeId
  amount
  netAmount
  status
  settlementRail
  notes
  failureReason
  processedAt
  createdAt
  productSold
  shippingFees
  commissionAmount
  commissionRate
`;

export const STORE_PAYOUT_SUMMARY_QUERY = gql`
  query StorePayoutSummary {
    storePayoutSummary {
      ${PAYOUT_SUMMARY_FIELDS}
    }
  }
`;

export const ADMIN_STORE_PAYOUT_SUMMARY_QUERY = gql`
  query AdminStorePayoutSummary($storeId: String!) {
    adminStorePayoutSummary(storeId: $storeId) {
      ${PAYOUT_SUMMARY_FIELDS}
    }
  }
`;

export const STORE_PAYOUTS_QUERY = gql`
  query StorePayouts($page: Int!, $limit: Int!) {
    storePayouts(page: $page, limit: $limit) {
      items {
        ${PAYOUT_FIELDS}
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const ADMIN_STORE_PAYOUTS_QUERY = gql`
  query AdminStorePayouts($storeId: String!, $page: Int!, $limit: Int!) {
    adminStorePayouts(storeId: $storeId, page: $page, limit: $limit) {
      items {
        ${PAYOUT_FIELDS}
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const PENDING_MANUAL_PAYOUTS_QUERY = gql`
  query PendingManualPayouts($page: Int, $limit: Int) {
    pendingManualPayouts(page: $page, limit: $limit) {
      items {
        ${PAYOUT_FIELDS}
        storeName
        bankName
        bankCode
        bankAccountName
        bankAccountNumber
        bankAccountVerificationStatus
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const REQUEST_PAYOUT_MUTATION = gql`
  mutation RequestPayout {
    requestPayout {
      ${PAYOUT_FIELDS}
    }
  }
`;

export const CANCEL_PAYOUT_REQUEST_MUTATION = gql`
  mutation CancelPayoutRequest {
    cancelPayoutRequest {
      ${PAYOUT_FIELDS}
    }
  }
`;

export const SETTLE_MANUAL_PAYOUT_MUTATION = gql`
  mutation SettleManualPayout($input: SettleManualPayoutInput!) {
    settleManualPayout(input: $input) {
      ${PAYOUT_FIELDS}
    }
  }
`;

export const REJECT_MANUAL_PAYOUT_MUTATION = gql`
  mutation RejectManualPayout($input: RejectManualPayoutInput!) {
    rejectManualPayout(input: $input) {
      ${PAYOUT_FIELDS}
    }
  }
`;

const ADMIN_AUDIT_LOG_FIELDS = `
  id
  actorType
  actorId
  actorLabel
  action
  resourceType
  resourceId
  metadata
  ipAddress
  requestId
  createdAt
`;

export const ADMIN_AUDIT_LOGS_QUERY = gql`
  query AdminAuditLogs($page: Int!, $limit: Int!, $filter: AdminAuditLogFilterInput) {
    adminAuditLogs(page: $page, limit: $limit, filter: $filter) {
      items {
        ${ADMIN_AUDIT_LOG_FIELDS}
      }
      pagination {
        page
        limit
        total
        totalPages
      }
    }
  }
`;

export const ORDER_AUDIT_LOG_QUERY = gql`
  query OrderAuditLog($orderId: String!, $storeId: String!) {
    orderAuditLog(orderId: $orderId, storeId: $storeId) {
      orderId
      entries {
        id
        orderId
        eventType
        occurredAt
        actorType
        actorId
        actorLabel
        storeId
        details {
          paymentMethod
          previousPaymentMethod
          newPaymentMethod
          approvalMethod
          note
          storeId
        }
      }
    }
  }
`;

const IAM_ROLE_FIELDS = `
  id
  name
  isPreset
  presetKey
  permissionIds
`;

export const MY_ADMIN_PERMISSIONS_QUERY = gql`
  query MyAdminPermissions {
    myAdminPermissions {
      isOwner
      permissions
    }
  }
`;

export const MY_STORE_PERMISSIONS_QUERY = gql`
  query MyStorePermissions($storeId: String) {
    myStorePermissions(storeId: $storeId) {
      isOwner
      permissions
    }
  }
`;

export const ADMIN_PERMISSION_CATALOG_QUERY = gql`
  query AdminPermissionCatalog {
    adminPermissionCatalog {
      domain
      sections {
        id
        labelTh
        permissions {
          id
          labelTh
          descriptionTh
        }
      }
    }
  }
`;

export const STORE_PERMISSION_CATALOG_QUERY = gql`
  query StorePermissionCatalog {
    storePermissionCatalog {
      domain
      sections {
        id
        labelTh
        permissions {
          id
          labelTh
          descriptionTh
        }
      }
    }
  }
`;

export const ADMIN_ROLES_QUERY = gql`
  query AdminRoles {
    adminRoles {
      ${IAM_ROLE_FIELDS}
    }
  }
`;

export const STORE_ROLES_QUERY = gql`
  query StoreRoles($storeId: String) {
    storeRoles(storeId: $storeId) {
      ${IAM_ROLE_FIELDS}
    }
  }
`;

export const CREATE_ADMIN_ROLE_MUTATION = gql`
  mutation CreateAdminRole($input: UpsertIamRoleInput!) {
    createAdminRole(input: $input) {
      ${IAM_ROLE_FIELDS}
    }
  }
`;

export const UPDATE_ADMIN_ROLE_MUTATION = gql`
  mutation UpdateAdminRole($roleId: String!, $input: UpsertIamRoleInput!) {
    updateAdminRole(roleId: $roleId, input: $input) {
      ${IAM_ROLE_FIELDS}
    }
  }
`;

export const DELETE_ADMIN_ROLE_MUTATION = gql`
  mutation DeleteAdminRole($roleId: String!) {
    deleteAdminRole(roleId: $roleId)
  }
`;

export const RESET_ADMIN_ROLE_PRESET_MUTATION = gql`
  mutation ResetAdminRolePreset($roleId: String!) {
    resetAdminRolePreset(roleId: $roleId) {
      ${IAM_ROLE_FIELDS}
    }
  }
`;

export const CREATE_STORE_ROLE_MUTATION = gql`
  mutation CreateStoreRole($storeId: String, $input: UpsertIamRoleInput!) {
    createStoreRole(storeId: $storeId, input: $input) {
      ${IAM_ROLE_FIELDS}
    }
  }
`;

export const UPDATE_STORE_ROLE_MUTATION = gql`
  mutation UpdateStoreRole($storeId: String, $roleId: String!, $input: UpsertIamRoleInput!) {
    updateStoreRole(storeId: $storeId, roleId: $roleId, input: $input) {
      ${IAM_ROLE_FIELDS}
    }
  }
`;

export const DELETE_STORE_ROLE_MUTATION = gql`
  mutation DeleteStoreRole($storeId: String, $roleId: String!) {
    deleteStoreRole(storeId: $storeId, roleId: $roleId)
  }
`;

export const RESET_STORE_ROLE_PRESET_MUTATION = gql`
  mutation ResetStoreRolePreset($storeId: String, $roleId: String!) {
    resetStoreRolePreset(storeId: $storeId, roleId: $roleId) {
      ${IAM_ROLE_FIELDS}
    }
  }
`;
