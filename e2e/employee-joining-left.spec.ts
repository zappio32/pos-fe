import { expect, test } from '@playwright/test'
import { e2eOwner, e2eRunId, localDate, openEmployeeDirectory, signIn } from './support'

test('records leaving directly from Joining and persists the event', async ({ page }) => {
  const employeeName = `E2E direct leaving ${e2eRunId}`
  await signIn(page, e2eOwner)
  await openEmployeeDirectory(page)
  await page.getByRole('link', { name: 'New employee', exact: true }).click()
  await page.getByLabel('Full name').fill(employeeName)
  await page.getByRole('button', { name: 'New employee', exact: true }).click()
  await page.getByRole('link', { name: employeeName, exact: true }).click()
  await expect(
    page.getByRole('heading', { name: employeeName }).locator('..').getByText('Joining', { exact: true }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Record leaving', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByLabel('Last working day')).toHaveValue(await localDate(page))
  await dialog.getByLabel('Reason').fill('E2E direct transition')
  await dialog.getByRole('button', { name: 'Record leaving', exact: true }).click()

  await expect(page.getByText('Left', { exact: true })).toBeVisible()
  await expect(page.getByText('E2E direct transition', { exact: true })).toBeVisible()
  await expect(page.getByText('Record leaving', { exact: true })).toBeVisible()
  await page.reload()
  await expect(page.getByText('Left', { exact: true })).toBeVisible()
  await expect(page.getByText('E2E direct transition', { exact: true })).toBeVisible()
})
