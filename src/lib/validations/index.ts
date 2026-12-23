import { z } from 'zod';

// Accepts Thai mobile (10 digits) and landline (9 digits) numbers, with optional
// spaces/dashes (e.g. "081-234-5678"). Rejects clearly non-phone input (emails, etc.)
// before it ever reaches the backend.
const THAI_PHONE_REGEX = /^0\d{8,9}$/;

/** Strip spaces/dashes so Thai local numbers match backend @IsPhoneNumber('TH'). */
export function normalizeThaiPhoneInput(value: string): string {
  return value.replace(/[\s-]/g, '');
}

const contactPhoneSchema = z
  .string()
  .optional()
  .refine(
    (value) => !value || THAI_PHONE_REGEX.test(normalizeThaiPhoneInput(value)),
    'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง',
  );

const requiredThaiPhoneSchema = z
  .string()
  .min(1, 'กรุณากรอกเบอร์โทรศัพท์')
  .refine(
    (value) => THAI_PHONE_REGEX.test(normalizeThaiPhoneInput(value)),
    'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง',
  );

/** Empty optional text → null so GraphQL clears the field; omit is handled by the caller. */
export function optionalClearableText(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? '';
  return trimmed ? trimmed : null;
}

export const loginSchema = z.object({
  email: z.email('กรุณากรอกอีเมลที่ถูกต้อง'),
  password: z.string().min(1, 'กรุณากรอกรหัสผ่าน'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const PRODUCT_NAME_MAX_LENGTH = 255;
export const PRODUCT_NAME_TOO_LONG_MESSAGE = 'ชื่อสินค้าต้องไม่เกิน 255 ตัวอักษร';

const productNameSchema = z
  .string()
  .min(1, 'กรุณากรอกชื่อสินค้า')
  .max(PRODUCT_NAME_MAX_LENGTH, PRODUCT_NAME_TOO_LONG_MESSAGE);

const productListingKindSchema = z.enum(['normal', 'special']);

export const productCreateSchema = z.object({
  name: productNameSchema,
  description: z.string().optional(),
  categoryId: z.string().optional(),
  petTypeId: z.string().optional(),
  brandId: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
  listingKind: productListingKindSchema.optional(),
});

export type ProductCreateFormValues = z.infer<typeof productCreateSchema>;

export const profileFormSchema = z.object({
  fullName: z.string().min(1, 'กรุณากรอกชื่อ'),
  email: z.email('กรุณากรอกอีเมลที่ถูกต้อง'),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

export const storeInfoFormSchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อร้านค้า'),
  description: z.string().optional(),
  contactPhone: contactPhoneSchema,
  contactEmail: z.union([z.literal(''), z.email('กรุณากรอกอีเมลที่ถูกต้อง')]).optional(),
  address: z.string().optional(),
  logoUrl: z.string().optional(),
  bannerUrl: z.string().optional(),
});

export type StoreInfoFormValues = z.infer<typeof storeInfoFormSchema>;

export const payoutFormSchema = z.object({
  bankCode: z.string().min(1, 'กรุณาเลือกธนาคาร'),
  bankAccountName: z.string().min(1, 'กรุณากรอกชื่อบัญชี'),
  bankAccountNumber: z
    .string()
    .min(1, 'กรุณากรอกเลขที่บัญชี')
    .refine((value) => value.replace(/\D/g, '').length >= 10, {
      message: 'เลขที่บัญชีต้องมีอย่างน้อย 10 หลัก',
    })
    .refine((value) => value.replace(/\D/g, '').length <= 15, {
      message: 'เลขที่บัญชีต้องไม่เกิน 15 หลัก',
    }),
});

export type PayoutFormValues = z.infer<typeof payoutFormSchema>;

export const inviteMemberSchema = z.object({
  email: z.email('กรุณากรอกอีเมลที่ถูกต้อง'),
  role: z.enum(['manager', 'staff', 'developer']),
  storeRoleId: z.string().uuid().optional(),
});

export type InviteMemberFormValues = z.infer<typeof inviteMemberSchema>;

export const proposeTaxonomySchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อ'),
});

export type ProposeTaxonomyFormValues = z.infer<typeof proposeTaxonomySchema>;

export const editTaxonomySchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อ'),
  slug: z
    .string()
    .min(1, 'กรุณากรอก slug')
    .max(255, 'slug ยาวเกินไป')
    .regex(/^[\p{L}\p{N}\p{M}-]+$/u, 'slug ใช้ได้เฉพาะตัวอักษร ตัวเลข และขีดกลาง'),
});

export type EditTaxonomyFormValues = z.infer<typeof editTaxonomySchema>;

export const productImageFormSchema = z.object({
  id: z.string().optional(),
  imageUrl: z.string().url('กรุณากรอก URL รูปภาพที่ถูกต้อง'),
  sortOrder: z.number().int().min(0),
  isThumbnail: z.boolean().optional(),
});

export type ProductImageFormValues = z.infer<typeof productImageFormSchema>;

export const productFormSchema = z.object({
  name: productNameSchema,
  description: z.string().optional(),
  basePrice: z.number().min(0, 'ราคาต้องไม่ต่ำกว่า 0').optional(),
  /** Original / strikethrough price for storefront discount % badge (not a coupon). */
  compareAtPrice: z.number().min(0, 'ราคาต้องไม่ต่ำกว่า 0').nullable().optional(),
  warning: z.string().optional(),
  expiryDate: z
    .string()
    .optional()
    .refine(
      (v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v) || !isNaN(Date.parse(v)),
      'รูปแบบวันที่ไม่ถูกต้อง (YYYY-MM-DD)',
    ),
  categoryId: z.string().optional(),
  petTypeId: z.string().optional(),
  brandId: z.string().optional(),
  tagIds: z.array(z.string()).optional(),
  listingKind: productListingKindSchema.optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  images: z.array(productImageFormSchema).optional(),
  newImageUrl: z
    .union([z.literal(''), z.string().url('กรุณากรอก URL รูปภาพที่ถูกต้อง')])
    .optional(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const registerVendorSchema = z
  .object({
    email: z.email('กรุณากรอกอีเมลที่ถูกต้อง'),
    password: z.string().min(8, 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'),
    confirmPassword: z.string().min(1, 'กรุณายืนยันรหัสผ่าน'),
    // .trim() ensures a whitespace-only name (e.g. "   ") fails min(1) instead
    // of being accepted as a "valid" full name.
    fullName: z.string().trim().min(1, 'กรุณากรอกชื่อ-นามสกุล'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'รหัสผ่านไม่ตรงกัน',
    path: ['confirmPassword'],
  });

export type RegisterVendorFormValues = z.infer<typeof registerVendorSchema>;

export const acceptStoreMemberInviteSchema = z.object({
  fullName: z.string().trim().min(1, 'กรุณากรอกชื่อ-นามสกุล'),
  password: z.string().min(8, 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'),
});

export type AcceptStoreMemberInviteFormValues = z.infer<typeof acceptStoreMemberInviteSchema>;

export const storeRequestSchema = z.object({
  storeName: z.string().min(1, 'กรุณากรอกชื่อร้านค้า'),
  description: z.string().optional(),
  contactPhone: contactPhoneSchema,
  contactEmail: z.union([z.literal(''), z.email('กรุณากรอกอีเมลที่ถูกต้อง')]).optional(),
  address: z.string().optional(),
  logoUrl: z.string().optional(),
});

export type StoreRequestFormValues = z.infer<typeof storeRequestSchema>;

export const storeReactivationRequestSchema = z.object({
  title: z.string().min(1, 'กรุณากรอกหัวข้อ'),
  content: z.string().min(1, 'กรุณากรอกรายละเอียด'),
});

export type StoreReactivationRequestFormValues = z.infer<typeof storeReactivationRequestSchema>;

export {
  promotionFormSchema,
  type PromotionFormValues,
  getPromotionFormDefaults,
  buildPromotionConditions,
  parsePromotionConditions,
  assertPromotionType,
} from '@/lib/validations/promotions';

export const inviteVendorSchema = z.object({
  email: z.email('กรุณากรอกอีเมลที่ถูกต้อง'),
});

export type InviteVendorFormValues = z.infer<typeof inviteVendorSchema>;

export const adminStoreFormSchema = z.object({
  name: z.string().trim().min(1, 'กรุณากรอกชื่อร้านค้า'),
  slug: z.string().optional(),
  description: z.string().optional(),
  status: z.enum(['pending', 'approved', 'rejected', 'suspended']).optional(),
  contactPhone: contactPhoneSchema,
  contactEmail: z.union([z.literal(''), z.email('กรุณากรอกอีเมลที่ถูกต้อง')]).optional(),
  address: z.string().optional(),
  ownerId: z.string().min(1, 'กรุณาเลือกเจ้าของร้านค้า'),
});

export type AdminStoreFormValues = z.infer<typeof adminStoreFormSchema>;

export const adminStoreEditFormSchema = adminStoreFormSchema.extend({
  commissionRate: z
    .number({ error: 'กรุณากรอกตัวเลขเปอร์เซ็นต์ที่ถูกต้อง' })
    .int('กรุณากรอกอัตรา 0 ถึง 100')
    .min(0, 'กรุณากรอกอัตรา 0 ถึง 100')
    .max(100, 'กรุณากรอกอัตรา 0 ถึง 100'),
});

export type AdminStoreEditFormValues = z.infer<typeof adminStoreEditFormSchema>;

export const adminVendorFormSchema = z.object({
  fullName: z.string().min(1, 'กรุณากรอกชื่อ'),
  email: z.email('กรุณากรอกอีเมลที่ถูกต้อง'),
});

export type AdminVendorFormValues = z.infer<typeof adminVendorFormSchema>;

export const adminCustomerFormSchema = z.object({
  fullName: z.string().optional(),
  email: z.union([z.literal(''), z.email('กรุณากรอกอีเมลที่ถูกต้อง')]).optional(),
  phone: requiredThaiPhoneSchema,
  dateOfBirth: z.string().optional(),
});

export type AdminCustomerFormValues = z.infer<typeof adminCustomerFormSchema>;

export const adminCustomerAddressFormSchema = z.object({
  label: z.string().min(1, 'กรุณากรอกป้ายชื่อที่อยู่'),
  recipientName: z.string().min(1, 'กรุณากรอกชื่อผู้รับ'),
  recipientPhone: requiredThaiPhoneSchema,
  addressLine1: z.string().min(1, 'กรุณากรอกที่อยู่'),
  addressLine2: z.string().optional(),
  tumbon: z.string().optional(),
  amphoe: z.string().min(1, 'กรุณากรอกอำเภอ/เขต'),
  province: z.string().min(1, 'กรุณากรอกจังหวัด'),
  postalCode: z.string().min(5, 'กรุณากรอกรหัสไปรษณีย์').max(10, 'กรุณากรอกรหัสไปรษณีย์ให้ถูกต้อง'),
  isDefault: z.boolean().optional(),
});

export type AdminCustomerAddressFormValues = z.infer<typeof adminCustomerAddressFormSchema>;

export const adminOrderShippingFormSchema = z.object({
  fullName: z.string().min(1, 'กรุณากรอกชื่อผู้รับ'),
  phone: requiredThaiPhoneSchema,
  addressLine1: z.string().min(1, 'กรุณากรอกที่อยู่'),
  addressLine2: z.string().optional(),
  tumbon: z.string().optional(),
  amphoe: z.string().min(1, 'กรุณากรอกอำเภอ/เขต'),
  province: z.string().min(1, 'กรุณากรอกจังหวัด'),
  postalCode: z.string().min(5, 'กรุณากรอกรหัสไปรษณีย์').max(10, 'กรุณากรอกรหัสไปรษณีย์ให้ถูกต้อง'),
});

export type AdminOrderShippingFormValues = z.infer<typeof adminOrderShippingFormSchema>;

export const shippingOptionSchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อ'),
  description: z.string().optional(),
  price: z.number().min(0, 'ราคาต้องไม่ต่ำกว่า 0'),
  providerId: z.string().optional(),
  isActive: z.boolean().optional(),
});

export type ShippingOptionFormValues = z.infer<typeof shippingOptionSchema>;

export const forgotPasswordSchema = z.object({
  email: z.email('กรุณากรอกอีเมลที่ถูกต้อง'),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'),
    confirmPassword: z.string().min(1, 'กรุณายืนยันรหัสผ่าน'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'รหัสผ่านไม่ตรงกัน',
    path: ['confirmPassword'],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const bannerFormSchema = z.object({
  title: z.string().min(1, 'กรุณากรอกชื่อแบนเนอร์'),
  imageUrl: z.string().min(1, 'กรุณาอัปโหลดรูปภาพ').url('กรุณาอัปโหลดรูปภาพ'),
  mobileImageUrl: z.union([z.literal(''), z.string().url('กรุณาอัปโหลดรูปภาพ')]).optional(),
  linkUrl: z.union([z.literal(''), z.string().url('กรุณากรอก URL ที่ถูกต้อง')]).optional(),
  isActive: z.boolean().optional(),
});

export type BannerFormValues = z.infer<typeof bannerFormSchema>;

export const sponsorFormSchema = z.object({
  name: z.string().min(1, 'กรุณากรอกชื่อสปอนเซอร์'),
  imageUrl: z.string().min(1, 'กรุณาอัปโหลดรูปภาพ').url('กรุณาอัปโหลดรูปภาพ'),
  linkUrl: z.union([z.literal(''), z.string().url('กรุณากรอก URL ที่ถูกต้อง')]).optional(),
  isActive: z.boolean().optional(),
});

export type SponsorFormValues = z.infer<typeof sponsorFormSchema>;

export const adFormSchema = z.object({
  title: z.string().min(1, 'กรุณากรอกชื่อโฆษณา'),
  imageUrl: z.string().min(1, 'กรุณาอัปโหลดรูปภาพ').url('กรุณาอัปโหลดรูปภาพ'),
  linkUrl: z.union([z.literal(''), z.string().url('กรุณากรอก URL ที่ถูกต้อง')]).optional(),
  isActive: z.boolean().optional(),
});

export type AdFormValues = z.infer<typeof adFormSchema>;

export const inviteAdminSchema = z.object({
  email: z.email('กรุณากรอกอีเมลที่ถูกต้อง'),
  role: z.enum(['admin', 'marketing', 'staff']),
  adminRoleId: z.string().uuid().optional(),
});

export type InviteAdminFormValues = z.infer<typeof inviteAdminSchema>;

export const adminProfileFormSchema = z.object({
  fullName: z.string().min(1, 'กรุณากรอกชื่อ'),
});

export type AdminProfileFormValues = z.infer<typeof adminProfileFormSchema>;

export const loginImagesFormSchema = z.object({
  desktopImageUrl: z.string().min(1, 'ต้องมีรูปเดสก์ท็อป'),
  mobileImageUrl: z.string(),
  altText: z.string().max(255, 'ข้อความ alt ต้องไม่เกิน 255 ตัวอักษร'),
});

export type LoginImagesFormValues = z.infer<typeof loginImagesFormSchema>;

export const bankTransferFormSchema = z.object({
  enabled: z.boolean(),
  bankName: z.string().trim().min(1, 'กรุณาเลือกธนาคาร').max(255),
  accountName: z.string().trim().min(1, 'ต้องระบุชื่อบัญชี').max(255),
  accountNumber: z
    .string()
    .trim()
    .min(1, 'ต้องระบุเลขบัญชี')
    .max(255)
    .refine((value) => {
      const digits = value.replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 15;
    }, 'เลขบัญชีต้องมี 10–15 หลัก'),
});

export type BankTransferFormValues = z.infer<typeof bankTransferFormSchema>;

export const STOREFRONT_MAINTENANCE_REASONS = [
  'MAINTENANCE',
  'NOT_READY',
  'SYSTEM_UPDATE',
  'OTHER',
] as const;

export type StorefrontMaintenanceReason = (typeof STOREFRONT_MAINTENANCE_REASONS)[number];

export const storefrontMaintenanceFormSchema = z
  .object({
    enabled: z.boolean(),
    reason: z.enum(STOREFRONT_MAINTENANCE_REASONS).nullable(),
    customMessage: z.string().max(255, 'ข้อความยาวเกินไป'),
    untilAt: z.string(),
  })
  .superRefine((value, ctx) => {
    if (!value.enabled) return;

    if (!value.reason) {
      ctx.addIssue({
        code: 'custom',
        path: ['reason'],
        message: 'กรุณาเลือกเหตุผล',
      });
    }

    if (value.reason === 'OTHER' && !value.customMessage.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['customMessage'],
        message: 'กรุณาระบุเหตุผลเพิ่มเติม',
      });
    }

    if (value.untilAt.trim()) {
      const ms = Date.parse(value.untilAt);
      if (Number.isNaN(ms)) {
        ctx.addIssue({
          code: 'custom',
          path: ['untilAt'],
          message: 'วันที่ไม่ถูกต้อง',
        });
      } else if (ms <= Date.now()) {
        ctx.addIssue({
          code: 'custom',
          path: ['untilAt'],
          message: 'ต้องเป็นเวลาในอนาคต',
        });
      }
    }
  });

export type StorefrontMaintenanceFormValues = z.infer<typeof storefrontMaintenanceFormSchema>;
