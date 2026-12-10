import { test, expect } from '@playwright/test';

test.describe('BadmintonShop Main User Flows (E2E)', () => {
  test('completes Racket Finder quiz and navigates to Shop', async ({ page }) => {
    await page.goto('/racket-finder');

    // Verify page heading
    await expect(page.getByRole('heading', { name: 'Badminton Racket Finder' })).toBeVisible();

    // Next button should be disabled until a style is selected
    const nextButton = page.getByRole('button', { name: /Tiếp theo/i });
    await expect(nextButton).toBeDisabled();

    // Step 1: Select Attacking playing style
    await page.getByText('Tấn công (Attacking)').click();
    await expect(nextButton).toBeEnabled();
    await nextButton.click();

    // Step 2: Select Strong wrist
    await expect(page.getByRole('heading', { name: /Lực cổ tay/i })).toBeVisible();
    await page.getByText('Chơi tốt / Cổ tay khỏe').click();
    await nextButton.click();

    // Step 3: Select High budget (> $200)
    await expect(page.getByRole('heading', { name: /Ngân sách dự kiến/i })).toBeVisible();
    await page.getByText('Cao cấp (Trên $200)').click();
    await nextButton.click();

    // Step 4: Select Yonex and view results
    await expect(page.getByRole('heading', { name: /thương hiệu ưa thích/i })).toBeVisible();
    await page.getByText('YONEX', { exact: true }).click();
    await page.getByRole('button', { name: /Xem kết quả/i }).click();

    // Step 5: Verify recommended Yonex attacking rackets from the live test API
    await expect(page.getByRole('heading', { name: /Cây vợt phù hợp nhất với bạn/i })).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('heading', { name: /Astrox 100 ZZ Kurenai/i })).toBeVisible();

    // Navigate to Shop via link
    await page.getByRole('link', { name: /Ghé thăm cửa hàng/i }).click();
    await expect(page).toHaveURL(/\/shop/);
  });
});
