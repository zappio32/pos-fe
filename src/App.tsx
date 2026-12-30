import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ErrorBoundary from './components/ErrorBoundary'
import AuthenticatedLayout from './components/AuthenticatedLayout'
import { AuthProvider } from './auth/AuthProvider'
import RequireAuth from './auth/RequireAuth'

const ReadinessPage = lazy(() => import('./pages/ReadinessPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const CompanyProfilePage = lazy(() => import('./pages/CompanyProfilePage'))
const LocationManagementPage = lazy(() => import('./pages/LocationManagementPage'))
const UserManagementPage = lazy(() => import('./pages/UserManagementPage'))
const AuditLogPage = lazy(() => import('./pages/AuditLogPage'))
const OneTimeCodePage = lazy(() => import('./pages/OneTimeCodePage'))
const ProductCataloguePage = lazy(() => import('./pages/ProductCataloguePage'))
const PurchasingPage = lazy(() => import('./pages/PurchasingPage'))
const SalesPage = lazy(() => import('./pages/SalesPage'))
const AccountingPage = lazy(() => import('./pages/AccountingPage'))
const UniformManagementPage = lazy(() => import('./pages/UniformManagementPage'))
const HumanResourcesOverviewPage = lazy(() => import('./pages/HumanResourcesOverviewPage'))
const HumanResourcesSetupPage = lazy(() => import('./pages/HumanResourcesSetupPage'))
const HumanResourcesEmployeeCreationPage = lazy(() => import('./pages/HumanResourcesEmployeeCreationPage'))
const HumanResourcesEmployeeDirectoryPage = lazy(() => import('./pages/HumanResourcesEmployeeDirectoryPage'))
const HumanResourcesEmployeeDetailPage = lazy(() => import('./pages/HumanResourcesEmployeeDetailPage'))
const HumanResourcesOrganizationPage = lazy(() => import('./pages/HumanResourcesOrganizationPage'))
const HRAnalyticsPage = lazy(() => import('./pages/HRAnalyticsPage'))
const HRModulesPage = lazy(() => import('./pages/HRModulesPage'))

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <Suspense
            fallback={
              <main className="grid min-h-screen place-items-center text-sm text-slate-600">
                Loading application…
              </main>
            }
          >
            <Routes>
              <Route path="/system" element={<ReadinessPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/accept-invite" element={<OneTimeCodePage mode="invite" />} />
              <Route path="/password-reset" element={<OneTimeCodePage mode="reset" />} />
              <Route element={<RequireAuth><AuthenticatedLayout /></RequireAuth>}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route
                  path="company"
                  element={
                    <RequireAuth permission="company.read">
                      <CompanyProfilePage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="locations"
                  element={
                    <RequireAuth permission="locations.read">
                      <LocationManagementPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="users"
                  element={
                    <RequireAuth permission="users.read">
                      <UserManagementPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="audit"
                  element={
                    <RequireAuth permission="audit.read">
                      <AuditLogPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="products"
                  element={
                    <RequireAuth permission="products.read">
                      <ProductCataloguePage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="purchasing"
                  element={
                    <RequireAuth permission="purchases.read">
                      <PurchasingPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="sales"
                  element={
                    <RequireAuth permission="sales.read">
                      <SalesPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="accounting"
                  element={
                    <RequireAuth permission="accounting.read">
                      <AccountingPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="hrms/employees/new"
                  element={
                    <RequireAuth permission="employees.manage">
                      <HumanResourcesEmployeeCreationPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="hrms/employees/:employeeId/edit"
                  element={
                    <RequireAuth permission="employees.manage">
                      <HumanResourcesEmployeeCreationPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="hrms/employees/:employeeId"
                  element={
                    <RequireAuth permission="employees.read">
                      <HumanResourcesEmployeeDetailPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="hrms/employees"
                  element={
                    <RequireAuth permission="employees.read">
                      <HumanResourcesEmployeeDirectoryPage />
                    </RequireAuth>
                  }
                />
                <Route path="hrms/organisation" element={<HumanResourcesOrganizationPage />} />
                <Route path="hrms/organisation/:section" element={<HumanResourcesOrganizationPage />} />
                <Route path="hrms/employers" element={<Navigate to="/hrms/organisation" replace />} />
                <Route path="hrms/organization" element={<Navigate to="/hrms/organisation" replace />} />
                <Route path="hrms/setup/*" element={<HumanResourcesSetupPage />} />
                <Route path="hrms/modules/:module" element={<HRModulesPage />} />
                <Route path="hrms/analytics" element={<HRAnalyticsPage />} />
                <Route path="hrms/analytics/:category" element={<HRAnalyticsPage />} />
                <Route path="hrms/*" element={<HumanResourcesOverviewPage />} />
                <Route path="uniform/*" element={<UniformManagementPage />} />
              </Route>
              <Route
                path="*"
                element={
                  <main className="grid min-h-screen place-items-center bg-slate-50 p-6">
                    <section className="max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                      <h1 className="text-xl font-semibold text-slate-900">Page not found</h1>
                      <p className="mt-2 text-sm text-slate-600">
                        This route is not part of the current application foundation.
                      </p>
                    </section>
                  </main>
                }
              />
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
