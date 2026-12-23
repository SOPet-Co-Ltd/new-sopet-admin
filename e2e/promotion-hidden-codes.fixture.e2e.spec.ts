import { test, expect, type Page } from '@playwright/test';
import { authenticateAsAdmin } from './fixtures/taxonomy/admin-auth';
import { fulfillGraphQL, getGraphQLOperation } from './fixtures/graphql-route';
import { sampleCreatedPromotion } from './fixtures/promotion-universal-conditions/data';
import {
  installPromotionUniversalConditionsGraphQLMocks,
  type CreatePromotionCapture,
} from './fixtures/promotion-universal-conditions/graphql-mock';

/** HC-001 / HC-003 — hidden platform promo create + list indicator. */

const SHOW_IN_LIST_CHECKBOX = /แสดงในรายการโปรโมชันที่หน้าชำระเงิน/;
const HIDDEN_LIST_LABEL = 'ไม่แสดงในรายการ';

const HIDDEN_LIST_PROMO = {
  ...sampleCreatedPromotion,
  id: 'promo-hc-created-1',
  code: 'SECRET50',
  name: 'รหัสลับ 50%',
  type: 'percentage',
  discountValue: 50,
  autoApply: false,
  showInPromotionList: false,
  conditions: null as string | null,
};

async function fillRequiredBasics(page: Page, code: string, name: string) {
  await page.getByLabel('รหัสโปรโมชัน').fill(code);
  await page.getByLabel('ชื่อโปรโมชัน').fill(name);
}

test.describe('Promotion hidden codes — admin (fixture-e2e)', () => {
  test.beforeEach(async ({ page }) => {
    await authenticateAsAdmin(page);
  });

  test('HC-001: create with showInPromotionList false persists in mutation input', async ({
    page,
  }) => {
    const lastCapture: { value: CreatePromotionCapture | null } = { value: null };

    await installPromotionUniversalConditionsGraphQLMocks(page, {
      onCreatePromotion: (capture) => {
        lastCapture.value = capture;
      },
    });

    await page.goto('/admin/promotions/new/percentage');
    await fillRequiredBasics(page, 'SECRET50', 'รหัสลับ 50%');
    await page.getByLabel('เปอร์เซ็นต์ส่วนลด').fill('50');

    const showInList = page.getByLabel(SHOW_IN_LIST_CHECKBOX);
    await expect(showInList).toBeChecked();
    await showInList.uncheck();
    await expect(showInList).not.toBeChecked();

    await page.getByRole('button', { name: 'สร้างโปรโมชัน' }).click();
    await expect.poll(() => lastCapture.value?.input?.showInPromotionList).toBe(false);
  });

  test('HC-003: admin list shows ไม่แสดงในรายการ for hidden promo', async ({ page }) => {
    await installPromotionUniversalConditionsGraphQLMocks(page);

    await page.route('**/graphql', async (route) => {
      const body = (route.request().postDataJSON() ?? {}) as { query?: string };
      const operation = getGraphQLOperation(body);
      if (operation === 'PlatformPromotions' || body.query?.includes('platformPromotions')) {
        await fulfillGraphQL(route, {
          platformPromotions: {
            items: [HIDDEN_LIST_PROMO],
            pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
          },
        });
        return;
      }
      await route.fallback();
    });

    await page.goto('/admin/promotions');
    await expect(page.getByText(HIDDEN_LIST_LABEL)).toBeVisible();
    await expect(page.getByText('รหัสลับ 50%')).toBeVisible();
  });
});
