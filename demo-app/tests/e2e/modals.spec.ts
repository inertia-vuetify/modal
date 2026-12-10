import { expect, test, type Page } from '@playwright/test';

const dialog = (page: Page) => page.locator('.v-overlay--active[role="dialog"]').last();
const alertDialog = (page: Page) => page.locator('.v-overlay--active[role="alertdialog"]');
const entered = (page: Page) => expect(page.locator('.v-overlay--active').last().locator('[data-inertiaui-modal-entered="true"]')).toBeVisible();

async function openModal(page: Page, label: string) {
    await page.goto('/');
    await page.getByRole('link', { name: label, exact: true }).click();
    await entered(page);
}

test('opens a routed modal and closes it with Escape', async ({ page }) => {
    await openModal(page, 'Modal');

    await expect(dialog(page)).toHaveAccessibleName('Profile');
    await expect(dialog(page)).toHaveAttribute('aria-modal', 'true');
    await expect(page).toHaveURL('/');

    await page.keyboard.press('Escape');
    await expect(page.locator('.v-overlay')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Modal', exact: true })).toBeFocused();
});

test('keeps the modal open with validation errors, and the server closes it after saving', async ({ page }) => {
    await openModal(page, 'Modal');
    const name = dialog(page).getByLabel('Name');

    await name.fill('');
    await dialog(page).getByRole('button', { name: 'Save' }).click();
    await expect(dialog(page)).toContainText('The name field is required.');

    await name.fill('Grace Hopper');
    await dialog(page).getByRole('button', { name: 'Save' }).click();
    await expect(page.locator('.v-overlay')).toHaveCount(0);
    await expect(page).toHaveURL('/');
});

test('asks in a dialog before discarding unsaved changes', async ({ page }) => {
    await openModal(page, 'Modal');
    await dialog(page).getByLabel('Name').fill('Changed');

    await page.keyboard.press('Escape');
    await expect(alertDialog(page)).toHaveAccessibleName('Discard your changes?');
    await alertDialog(page).getByRole('button', { name: 'Cancel' }).click();
    await expect(alertDialog(page)).toHaveCount(0);
    await expect(dialog(page)).toHaveAccessibleName('Profile');

    await dialog(page).getByRole('button', { name: 'Cancel' }).click();
    await alertDialog(page).getByRole('button', { name: 'Confirm' }).click();
    await expect(page.locator('.v-overlay')).toHaveCount(0);
});

test('resolves confirm() with the answer', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Confirm' }).click();
    await expect(alertDialog(page)).toHaveAccessibleName('Delete the profile?');
    await expect(alertDialog(page).getByRole('button', { name: 'Cancel' })).toBeFocused();
    await alertDialog(page).getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('Confirmed')).toBeVisible();

    await page.getByRole('button', { name: 'Confirm' }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByText('Cancelled')).toBeVisible();
});

test('closes on backdrop click unless disabled', async ({ page }) => {
    await openModal(page, 'Slideover');
    await page.mouse.click(10, 300);
    await expect(page.locator('.v-overlay')).toHaveCount(0);

    await page.getByRole('link', { name: 'No outside close' }).click();
    await entered(page);
    await page.mouse.click(10, 300);
    await expect(dialog(page)).toBeVisible();
});

test('updates the URL in navigate mode, closes on Back and reopens on Forward', async ({ page }) => {
    await openModal(page, 'Navigate');
    await expect(page).toHaveURL('/profile');

    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(page.locator('.v-overlay')).toHaveCount(0);

    await page.goForward();
    await expect(page).toHaveURL('/profile');
    await expect(dialog(page)).toHaveAccessibleName('Profile');
});

test('gives nested navigate modals their own history entries', async ({ page }) => {
    await openModal(page, 'Nested navigate');
    await expect(page).toHaveURL('/nested');
    await dialog(page).getByRole('link', { name: 'Open profile in URL' }).click();
    await expect(page).toHaveURL('/profile');
    await expect(dialog(page)).toHaveAccessibleName('Profile');

    await page.goBack();
    await expect(page).toHaveURL('/nested');
    await expect(dialog(page)).toHaveAccessibleName('Nested');

    await page.goBack();
    await expect(page).toHaveURL('/');
    await expect(page.locator('.v-overlay')).toHaveCount(0);

    await page.goForward();
    await expect(page).toHaveURL('/nested');
    await expect(dialog(page)).toHaveAccessibleName('Nested');

    await page.goForward();
    await expect(page).toHaveURL('/profile');
    await expect(dialog(page)).toHaveAccessibleName('Profile');
    await expect(page.locator('.v-overlay--active')).toHaveCount(2);
});

test('stacks nested modals and closes them one by one', async ({ page }) => {
    await openModal(page, 'Nested');
    await dialog(page).getByRole('link', { name: 'Open profile', exact: true }).click();
    await expect(page.locator('.v-overlay[aria-hidden="true"]')).toHaveCount(1);
    await expect(dialog(page)).toHaveAccessibleName('Profile');

    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveAccessibleName('Nested');
    await expect(dialog(page).getByRole('link', { name: 'Open profile', exact: true })).toBeFocused();
    // Vuetify hands Escape to the dialog beneath a task later, which a key press right away can beat.
    await expect(page.locator('.v-overlay')).toHaveCount(1);

    await page.keyboard.press('Escape');
    await expect(page.locator('.v-overlay')).toHaveCount(0);
});

test('loads deferred props and reloads props', async ({ page }) => {
    await openModal(page, 'Stats');
    await expect(dialog(page).getByRole('progressbar')).toBeVisible();
    await expect(dialog(page)).toContainText('42 visits');

    const time = await dialog(page).locator('.time').textContent();
    await dialog(page).getByRole('button', { name: 'Refresh' }).click();
    await expect(dialog(page).locator('.time')).not.toHaveText(time!);
});

test('returns a result from a nested modal to its parent', async ({ page }) => {
    await openModal(page, 'Nested');
    await dialog(page).getByRole('link', { name: 'Pick a color' }).click();
    await expect(dialog(page)).toHaveAccessibleName('Pick a color');

    await dialog(page).getByRole('button', { name: 'Blue' }).click();
    await expect(dialog(page)).toHaveAccessibleName('Nested');
    await expect(dialog(page)).toContainText('Picked Blue');
});

test('shows a loading panel at once for an instant modal, then its page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Instant' }).click();

    await expect(dialog(page).locator('.im-loading')).toBeVisible();
    await expect(dialog(page)).toHaveAccessibleName('Long content');
    await expect(page.locator('.v-overlay')).toHaveCount(1);
});

test('opens prefetched modals from the cache', async ({ page }) => {
    await page.goto('/');
    const requests: string[] = [];
    page.on('request', (request) => {
        if (new URL(request.url()).pathname === '/profile') requests.push(request.method());
    });

    await page.getByRole('link', { name: 'Prefetched', exact: true }).hover();
    await expect.poll(() => requests.length).toBe(1);

    await page.getByRole('link', { name: 'Prefetched', exact: true }).click();
    await expect(dialog(page)).toHaveAccessibleName('Profile');
    expect(requests).toHaveLength(1);
});

test('restores the URL after closing a prefetched modal in navigate mode', async ({ page }) => {
    await page.goto('/');
    const prefetched = page.waitForResponse((response) => new URL(response.url()).pathname === '/profile');
    await page.getByRole('link', { name: 'Prefetched navigate' }).hover();
    await prefetched;

    await page.getByRole('link', { name: 'Prefetched navigate' }).click();
    await expect(page).toHaveURL('/profile');

    await page.keyboard.press('Escape');
    await expect(page).toHaveURL('/');
});

test('opens a modal URL over its base page, and closing leads to the base URL', async ({ page }) => {
    await page.goto('/profile');

    await expect(dialog(page)).toHaveAccessibleName('Profile');
    await expect(page.getByRole('link', { name: 'Slideover', exact: true })).toBeAttached();
    await expect(page).toHaveURL('/profile');

    await page.keyboard.press('Escape');
    await expect(page.locator('.v-overlay')).toHaveCount(0);
    await expect(page).toHaveURL('/');
});

test('goes fullscreen or becomes a bottom sheet on phones when asked to', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openModal(page, 'Modal');
    await expect(page.locator('.v-dialog--fullscreen')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('.v-overlay')).toHaveCount(0);

    await page.getByRole('link', { name: 'Fullscreen on phones' }).click();
    await expect(page.locator('.v-dialog--fullscreen')).toHaveCount(1);
    await entered(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('.v-overlay')).toHaveCount(0);

    await page.getByRole('link', { name: 'Sheet on phones' }).click();
    await entered(page);
    await expect(dialog(page).locator('.im-sheet-handle')).toBeVisible();
    expect((await dialog(page).locator('.v-overlay__content').boundingBox())!.width).toBe(390);
});

test('server-renders pages, and the skeleton for a modal URL', async ({ request }) => {
    test.skip(!process.env.E2E_SSR, 'Needs the Inertia SSR server');

    expect(await (await request.get('/')).text()).toContain('v-application');
    expect(await (await request.get('/profile')).text()).toContain('im-skeleton');
});
