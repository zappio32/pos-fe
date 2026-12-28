import axios from 'axios'
import { apiClient } from './client'

export interface LoginInput {
  tenant_code: string
  user_identifier: string
  password: string
}

export interface LocationSummary {
  id: string
  name: string
  code: string | null
  location_type: string
  active: boolean
}

export interface SessionResponse {
  user_id: string
  name: string
  tenant_id: string
  tenant_name: string
  role_code: string
  permissions: string[]
  current_location_id: string | null
  locations: LocationSummary[]
}

export interface UserSummary {
  id: string
  name: string
  email: string | null
  user_identifier: string | null
  role_code: string | null
  role_name: string | null
  account_status: string
  membership_status: string
  locations: LocationSummary[]
}

export interface UserListResponse {
  items: UserSummary[]
  offset: number
  limit: number
  total: number
}

export interface RoleSummary {
  code: string
  name: string
  permissions: string[]
}

export interface UserCreateInput {
  name: string
  user_identifier: string
  email: string
  role_code: string
  location_ids: string[]
}

export interface UserUpdateInput {
  name?: string
  email?: string
  user_identifier?: string
  role_code?: string
  membership_status?: 'active' | 'disabled'
  location_ids?: string[]
}

export interface AuditEvent {
  id: string
  actor_user_id: string | null
  target_user_id: string | null
  tenant_id: string | null
  location_id: string | null
  action: string
  result: string
  request_id: string
  source_ip: string | null
  created_at: string
}

export interface AuditEventListResponse {
  items: AuditEvent[]
  offset: number
  limit: number
  total: number
}

export async function login(input: LoginInput): Promise<void> {
  await apiClient.post('/api/v1/auth/login', input)
}

export async function getSession(): Promise<SessionResponse | null> {
  try {
    const response = await apiClient.get<SessionResponse>('/api/v1/auth/session')
    return response.data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      return null
    }
    throw error
  }
}

export async function logout(): Promise<void> {
  await apiClient.post('/api/v1/auth/logout')
}

export async function selectLocation(locationId: string): Promise<SessionResponse> {
  const response = await apiClient.post<SessionResponse>('/api/v1/auth/location', {
    location_id: locationId,
  })
  return response.data
}

export async function getUsers(search: string): Promise<UserListResponse> {
  const response = await apiClient.get<UserListResponse>('/api/v1/users', {
    params: { search: search || undefined, limit: 100 },
  })
  return response.data
}

export async function getRoles(): Promise<RoleSummary[]> {
  const response = await apiClient.get<RoleSummary[]>('/api/v1/roles')
  return response.data
}

export async function getLocations(): Promise<LocationSummary[]> {
  const response = await apiClient.get<LocationSummary[]>('/api/v1/locations')
  return response.data
}

export async function createUser(input: UserCreateInput): Promise<UserSummary> {
  const response = await apiClient.post<UserSummary>('/api/v1/users', input)
  return response.data
}

export async function updateUser(
  userId: string,
  input: UserUpdateInput,
): Promise<UserSummary> {
  const response = await apiClient.patch<UserSummary>(`/api/v1/users/${userId}`, input)
  return response.data
}

export async function resendInvite(userId: string): Promise<void> {
  await apiClient.post(`/api/v1/users/${userId}/resend-invite`)
}

export async function sendPasswordReset(userId: string): Promise<void> {
  await apiClient.post(`/api/v1/users/${userId}/password-reset`)
}

export async function acceptInvite(token: string, password?: string): Promise<void> {
  await apiClient.post('/api/v1/auth/invite/accept', { token, password })
}

export async function completePasswordReset(token: string, password: string): Promise<void> {
  await apiClient.post('/api/v1/auth/password-reset/complete', { token, password })
}

export async function getAuditEvents(): Promise<AuditEventListResponse> {
  const response = await apiClient.get<AuditEventListResponse>('/api/v1/audit-events', {
    params: { limit: 100 },
  })
  return response.data
}
