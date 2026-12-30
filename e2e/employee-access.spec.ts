import { expect, test } from '@playwright/test'
import {
  e2eCashier,
  e2eHrManager,
  e2eTenantCode,
  hiddenEmployeeId,
  hiddenLocationName,
  otherTenantEmployeeId,
  openEmployeeDirectory,
  signIn,
  visibleLocationName,
} from './support'

test('enforces employee permission, tenant and location scope, and salary field access', async ({
  browser,
  page,
}) => {
  await signIn(page, e2eHrManager)
  await openEmployeeDirectory(page)
  await expect(page.getByRole('link', { name: 'E2E visible-scope employee' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'E2E hidden-scope employee' })).toHaveCount(0)

  const deniedResponses: number[] = []
  page.on('response', (response) => {
    const path = new URL(response.url()).pathname
    if ([`/api/v1/employees/${hiddenEmployeeId}`, `/api/v1/employees/${otherTenantEmployeeId}`].includes(path)) {
      deniedResponses.push(response.status())
    }
  })
  await page.goto(`/hrms/employees/${hiddenEmployeeId}`)
  await expect.poll(() => deniedResponses).toContain(404)
  await expect(page.getByRole('alert')).toBeVisible()
  await page.goto(`/hrms/employees/${otherTenantEmployeeId}`)
  await expect.poll(() => deniedResponses.filter((status) => status === 404)).toHaveLength(2)
  await expect(page.getByRole('alert')).toBeVisible()

  await page.goto('/hrms/employees/new')
  await expect(page.getByLabel('Work location')).toContainText(visibleLocationName)
  await expect(page.getByLabel('Work location')).not.toContainText(hiddenLocationName)
  await expect(page.getByText('Salary payment', { exact: true })).toHaveCount(0)
  await expect(page.getByLabel('IBAN')).toHaveCount(0)

  const cashierContext = await browser.newContext()
  try {
    const cashierPage = await cashierContext.newPage()
    await cashierPage.goto('/login')
    await cashierPage.getByLabel('Company code').fill(e2eTenantCode)
    await cashierPage.getByLabel('User ID').fill(e2eCashier)
    await cashierPage.getByLabel('Password').fill('incorrect-e2e-password')
    await cashierPage.getByRole('button', { name: 'Sign in' }).click()
    await expect(cashierPage.getByRole('alert')).toBeVisible()

    await signIn(cashierPage, e2eCashier)
    await cashierPage.goto('/hrms/employees')
    await expect(cashierPage.getByRole('heading', { name: 'Access denied' })).toBeVisible()
  } finally {
    await cashierContext.close()
  }
})
