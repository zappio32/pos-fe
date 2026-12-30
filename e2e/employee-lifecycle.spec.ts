import { expect, test } from '@playwright/test'
import {
  e2eOwner,
  e2eRunId,
  localDate,
  openEmployeeDirectory,
  signIn,
} from './support'

test('creates an employee, activates them, records leaving, and filters history', async ({ page }) => {
  const employeeName = `E2E lifecycle ${e2eRunId}`
  await signIn(page, e2eOwner)
  await openEmployeeDirectory(page)
  await page.getByRole('link', { name: 'New employee', exact: true }).click()
  await page.getByLabel('Full name').fill(employeeName)
  await page.getByRole('button', { name: 'New employee', exact: true }).click()

  await expect(page.getByText(`${employeeName} was created.`)).toBeVisible()
  await page.getByRole('link', { name: employeeName, exact: true }).click()
  await expect(
    page.getByRole('heading', { name: employeeName }).locator('..').getByText('Joining', { exact: true }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Mark as joined', exact: true }).click()
  const joinDialog = page.getByRole('dialog')
  await expect(joinDialog.getByText('The first working day. The employee becomes active.')).toBeVisible()
  await expect(joinDialog.getByLabel('First working day')).toHaveValue(await localDate(page))
  await joinDialog.getByRole('button', { name: 'Mark as joined', exact: true }).click()
  await expect(page.getByText('Active', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Record leaving', exact: true }).click()
  const leavingDialog = page.getByRole('dialog')
  await expect(leavingDialog.getByText('The last working day. A contract in force ends that day.')).toBeVisible()
  await expect(leavingDialog.getByLabel('Last working day')).toHaveValue(await localDate(page))
  await leavingDialog.getByLabel('Reason').fill('E2E verified departure')
  await leavingDialog.getByRole('button', { name: 'Record leaving', exact: true }).click()
  await expect(page.getByText('Left', { exact: true })).toBeVisible()
  await expect(page.getByText('E2E verified departure', { exact: true })).toBeVisible()
  await expect(page.getByText('Marked as joined', { exact: true })).toBeVisible()
  await expect(page.getByText('Record leaving', { exact: true })).toBeVisible()

  await page.reload()
  await expect(page.getByText('Left', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Back to employees', exact: true }).click()
  await page.getByRole('button', { name: 'Left', exact: true }).click()
  await expect(page.getByRole('link', { name: employeeName, exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Active', exact: true }).click()
  await expect(page.getByRole('link', { name: employeeName, exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Joining', exact: true }).click()
  await expect(page.getByRole('link', { name: employeeName, exact: true })).toHaveCount(0)
})
