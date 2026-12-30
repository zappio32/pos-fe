import { expect, type Page } from '@playwright/test'

function requiredEnvironmentValue(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`${name} must be supplied by the disposable E2E runner.`)
  }
  return value
}

export const e2eTenantCode = requiredEnvironmentValue('POS_E2E_TENANT_CODE')
export const e2ePassword = requiredEnvironmentValue('POS_E2E_PASSWORD')
export const e2eOwner = requiredEnvironmentValue('POS_E2E_OWNER_USER')
export const e2eHrManager = requiredEnvironmentValue('POS_E2E_HR_USER')
export const e2eCashier = requiredEnvironmentValue('POS_E2E_CASHIER_USER')
export const visibleLocationName = requiredEnvironmentValue('POS_E2E_VISIBLE_LOCATION')
export const hiddenLocationName = requiredEnvironmentValue('POS_E2E_HIDDEN_LOCATION')
export const hiddenEmployeeId = requiredEnvironmentValue('POS_E2E_HIDDEN_EMPLOYEE_ID')
export const otherTenantEmployeeId = requiredEnvironmentValue('POS_E2E_OTHER_TENANT_EMPLOYEE_ID')
export const e2eRunId = requiredEnvironmentValue('POS_E2E_RUN_ID')

export async function signIn(page: Page, userIdentifier: string): Promise<void> {
  await page.goto('/login')
  await page.getByLabel('Company code').fill(e2eTenantCode)
  await page.getByLabel('User ID').fill(userIdentifier)
  await page.getByLabel('Password').fill(e2ePassword)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
}

export async function openEmployeeDirectory(page: Page): Promise<void> {
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'HR overview', exact: true })
    .click()
  await page.getByRole('link', { name: 'Employees', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Employee directory' })).toBeVisible()
}

export function localDate(page: Page): Promise<string> {
  return page.evaluate(() => {
    const date = new Date()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day}`
  })
}
