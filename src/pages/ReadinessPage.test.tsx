import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getLiveness } from '../api/health'
import ReadinessPage from './ReadinessPage'

vi.mock('../api/health', () => ({
  getLiveness: vi.fn(),
}))

const mockedGetLiveness = vi.mocked(getLiveness)

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <ReadinessPage />
    </QueryClientProvider>,
  )
}

describe('ReadinessPage', () => {
  beforeEach(() => {
    mockedGetLiveness.mockReset()
  })

  it('reports the API as online after a successful health response', async () => {
    mockedGetLiveness.mockResolvedValue({ status: 'ok' })

    renderPage()

    expect(await screen.findByText('API online')).toBeInTheDocument()
  })

  it('shows an explicit unavailable state and retries on request', async () => {
    mockedGetLiveness.mockRejectedValue(new Error('connection refused'))

    renderPage()

    expect(await screen.findByText('API unavailable')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Check again' }))

    await waitFor(() => {
      expect(mockedGetLiveness).toHaveBeenCalledTimes(2)
    })
  })
})
