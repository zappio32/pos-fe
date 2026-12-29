export interface NavigationItem {
  to: string
  label: string
  permission?: string
}

export interface NavigationGroup {
  label: string
  items: NavigationItem[]
}

const navigationGroups: NavigationGroup[] = [
  {
    label: 'Workspace',
    items: [{ to: '/dashboard', label: 'Dashboard' }],
  },
  {
    label: 'Operations',
    items: [
      { to: '/products', label: 'Products & catalogue', permission: 'products.read' },
      { to: '/purchasing', label: 'Purchasing', permission: 'purchases.read' },
      { to: '/sales', label: 'Sales', permission: 'sales.read' },
    ],
  },
  {
    label: 'Finance',
    items: [{ to: '/accounting', label: 'Accounting', permission: 'accounting.read' }],
  },
  {
    label: 'People',
    items: [
      { to: '/hrms', label: 'HR overview' },
      { to: '/hrms/organisation', label: 'Organization' },
      { to: '/hrms/setup/recruitment', label: 'HR setup' },
      { to: '/uniform', label: 'Uniform' },
    ],
  },
  {
    label: 'Administration',
    items: [
      { to: '/company', label: 'Company', permission: 'company.read' },
      { to: '/locations', label: 'Branches & locations', permission: 'locations.read' },
      { to: '/users', label: 'Users', permission: 'users.read' },
      { to: '/audit', label: 'Audit log', permission: 'audit.read' },
    ],
  },
]

export function getVisibleNavigation(permissions: readonly string[]): NavigationGroup[] {
  const granted = new Set(permissions)

  return navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !item.permission || granted.has(item.permission)),
    }))
    .filter((group) => group.items.length > 0)
}
