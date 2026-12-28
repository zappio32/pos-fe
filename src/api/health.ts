import { apiClient } from './client'

export interface LivenessResponse {
  status: 'ok'
}

export async function getLiveness(): Promise<LivenessResponse> {
  const response = await apiClient.get<LivenessResponse>('/api/v1/health')
  return response.data
}
