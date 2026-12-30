import { apiClient } from './client'

export type HRAnalyticsCategory =
  | 'headcount'
  | 'movement'
  | 'attrition'
  | 'recruitment'
  | 'appraisals'
  | 'kpi-setup'
  | 'performance-lifecycle'
  | 'attendance-patterns'
  | 'documents'
  | 'contracts'
  | 'pro'
  | 'insurance'
  | 'nationality'

export interface HRAnalyticsKpi {
  label: string
  value: number | string | null
  formula_status: 'verified' | 'pending'
}

export interface HRAnalyticsBreakdown {
  label: string
  value: number
}

export interface HRAnalyticsRow {
  id: string
  employee_id: string | null
  employee_number: string | null
  full_name: string
  event_date: string | null
  event_type: string | null
  reason: string | null
  department: string | null
  nationality: string | null
  status: string | null
  details: Record<string, unknown> | null
}

export interface HRAnalyticsResponse {
  category: HRAnalyticsCategory
  from_date: string
  to_date: string
  available: boolean
  formula_status: 'verified' | 'partial' | 'pending'
  kpis: HRAnalyticsKpi[]
  breakdowns: HRAnalyticsBreakdown[]
  rows: HRAnalyticsRow[]
  offset: number
  limit: number
  total: number
  message: string | null
}

export interface HRAnalyticsQuery {
  category: HRAnalyticsCategory
  fromDate: string
  toDate: string
  offset?: number
  limit?: number
  source?: string
  designationId?: string
  sort?: string
  order?: 'asc' | 'desc'
}

export async function getHRAnalytics(query: HRAnalyticsQuery): Promise<HRAnalyticsResponse> {
  const response = await apiClient.get<HRAnalyticsResponse>(
    `/api/v1/hr-analytics/${query.category}`,
    {
      params: {
        from_date: query.fromDate,
        to_date: query.toDate,
        offset: query.offset,
        limit: query.limit,
        source: query.source || undefined,
        designation_id: query.designationId || undefined,
        sort: query.sort,
        order: query.order,
      },
    },
  )
  return response.data
}
