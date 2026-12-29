import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import HumanResourcesOverviewPage from './HumanResourcesOverviewPage'

function renderPage(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <HumanResourcesOverviewPage />
    </MemoryRouter>,
  )
}

describe('HumanResourcesOverviewPage', () => {
  it('renders the documented overview sections and entry labels without sample records', () => {
    renderPage('/hrms')

    expect(screen.getByRole('heading', { name: 'What needs you' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Start a task' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Dates to watch' })).toBeInTheDocument()
    expect(screen.getByText('Employer registration')).toBeInTheDocument()
    expect(screen.getByText('Salary setup')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'New employee' })).toHaveAttribute('href', '/hrms/employees/new')
    expect(screen.getByRole('note')).toHaveTextContent('No HR records')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('renders only the captured analytics category headings, without metric values', () => {
    renderPage('/hrms/analytics')

    const navigation = screen.getByRole('navigation', { name: 'Human resources navigation' })
    expect(within(navigation).getByRole('link', { name: 'Analytics' })).toHaveAttribute('href', '/hrms/analytics')
    expect(screen.getByRole('heading', { name: 'Attendance patterns' })).toBeInTheDocument()
    expect(screen.getByText('Named reports and their formulas were not captured.')).toBeInTheDocument()
    expect(screen.queryByText(/\b\d+\b/)).not.toBeInTheDocument()
  })
})
