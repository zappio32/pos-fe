import { apiClient } from './client'

export interface HRModuleRecord {
  id: string
  [key: string]: unknown
}

export interface HRModuleList {
  items: HRModuleRecord[]
  offset: number
  limit: number
  total: number
}

export async function listHRModule(
  resource: string,
  offset = 0,
  limit = 50,
): Promise<HRModuleList> {
  const response = await apiClient.get<HRModuleList>(`/api/v1/hr/${resource}`, {
    params: { offset, limit },
  })
  return response.data
}

export async function createHRModule(
  resource: string,
  values: Record<string, unknown>,
): Promise<HRModuleRecord> {
  const response = await apiClient.post<HRModuleRecord>(
    `/api/v1/hr/${resource}`,
    values,
  )
  return response.data
}

export async function updateHRModule(
  resource: string,
  id: string,
  values: Record<string, unknown>,
): Promise<HRModuleRecord> {
  const response = await apiClient.patch<HRModuleRecord>(
    `/api/v1/hr/${resource}/${id}`,
    values,
  )
  return response.data
}

export async function deleteHRModule(resource: string, id: string): Promise<void> {
  await apiClient.delete(`/api/v1/hr/${resource}/${id}`)
}
