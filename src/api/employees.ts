import { apiClient } from './client'

export interface EmployeeReference {
  id: string
  name: string
}

export interface EmployeeLoginReference extends EmployeeReference {
  user_identifier: string | null
}

export interface EmployeeOptions {
  locations: EmployeeReference[]
  departments: EmployeeReference[]
  designations: EmployeeReference[]
  reports_to: EmployeeReference[]
  logins: EmployeeLoginReference[]
}

export interface EmployeeInput {
  full_name: string
  login_user_id: string | null
  employer_registration: string | null
  visa_sponsor: string | null
  work_location_id: string | null
  designation_id: string | null
  department_id: string | null
  reports_to_id: string | null
  joining_date: string | null
  mobile: string | null
  work_email: string | null
  nationality: string | null
  arabic_name: string | null
  known_as: string | null
  gender: string | null
  date_of_birth: string | null
  marital_status: string | null
  work_schedule: string | null
  grade: string | null
  person_id_in_wps: string | null
  personal_email: string | null
  home_address: string | null
  emergency_contact_name: string | null
  emergency_contact_phone: string | null
  emergency_relationship: string | null
  paid_by?: string | null
  bank_or_exchange_house?: string | null
  iban?: string | null
  card_or_account_number?: string | null
  commission_on_own_sales?: number | null
  bank_routing_code?: string | null
}

export interface Employee {
  id: string
  full_name: string
  created_at: string
  updated_at: string
}

export interface EmployeeListResponse {
  items: EmployeeListItem[]
  offset: number
  limit: number
  total: number
}

export interface EmployeeListItem {
  id: string
  full_name: string
  designation_name: string | null
  department_name: string | null
  work_location_name: string | null
  joining_date: string | null
}

export interface EmployeeDetail extends EmployeeListItem {
  reports_to_name: string | null
  mobile: string | null
  work_email: string | null
  employer_registration: string | null
  visa_sponsor: string | null
  nationality: string | null
  grade: string | null
  login_user_id?: string | null
  work_location_id?: string | null
  designation_id?: string | null
  department_id?: string | null
  reports_to_id?: string | null
  arabic_name?: string | null
  known_as?: string | null
  gender?: string | null
  date_of_birth?: string | null
  marital_status?: string | null
  work_schedule?: string | null
  person_id_in_wps?: string | null
  personal_email?: string | null
  home_address?: string | null
  emergency_contact_name?: string | null
  emergency_contact_phone?: string | null
  emergency_relationship?: string | null
  paid_by?: string | null
  bank_or_exchange_house?: string | null
  iban?: string | null
  card_or_account_number?: string | null
  commission_on_own_sales?: number | null
  bank_routing_code?: string | null
}

export async function getEmployeeOptions(): Promise<EmployeeOptions> {
  const response = await apiClient.get<EmployeeOptions>('/api/v1/employees/options')
  return response.data
}

export async function getEmployees(q: string): Promise<EmployeeListResponse> {
  const response = await apiClient.get<EmployeeListResponse>('/api/v1/employees', {
    params: { q: q || undefined, limit: 100 },
  })
  return response.data
}

export async function getEmployee(employeeId: string): Promise<EmployeeDetail> {
  const response = await apiClient.get<EmployeeDetail>(`/api/v1/employees/${employeeId}`)
  return response.data
}

export async function createEmployee(input: EmployeeInput): Promise<Employee> {
  const response = await apiClient.post<Employee>('/api/v1/employees', input)
  return response.data
}

export async function updateEmployee(
  employeeId: string,
  input: EmployeeInput,
): Promise<Employee> {
  const response = await apiClient.patch<Employee>(`/api/v1/employees/${employeeId}`, input)
  return response.data
}
