import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import HumanResourcesSetupPage from './HumanResourcesSetupPage'

function renderPage(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <HumanResourcesSetupPage />
    </MemoryRouter>,
  )
}

describe('HumanResourcesSetupPage', () => {
  it('renders the observed recruitment setup headings and disabled fields', () => {
    renderPage('/hrms/setup/recruitment')

    expect(screen.getByRole('heading', { name: 'Scorecard criteria' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Offer-letter templates' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Aptitude tests' })).toBeInTheDocument()
    expect(screen.getByLabelText('Subject')).toBeDisabled()
    expect(screen.getByLabelText('Message')).toBeDisabled()
  })

  it('marks only the documented onboarding page address as required', () => {
    renderPage('/hrms/setup/onboarding')

    expect(screen.getByRole('columnheader', { name: 'Line' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Done by' })).toBeInTheDocument()
    expect(screen.getByLabelText('Page address')).toHaveAttribute('required')
    expect(screen.getByLabelText('Page address')).toBeDisabled()
    expect(screen.getByRole('heading', { name: 'Public-page options' })).toBeInTheDocument()
  })

  it('renders the captured performance table columns without sample rows', () => {
    renderPage('/hrms/setup/performance')

    const table = screen.getByRole('table')
    for (const column of ['KPI', 'Unit', 'Better when', 'How it is measured']) {
      expect(within(table).getByRole('columnheader', { name: column })).toBeInTheDocument()
    }
  })

  it('renders the captured leaving table columns without sample rows', () => {
    renderPage('/hrms/setup/exits')

    const tables = screen.getAllByRole('table')
    expect(within(tables[0]!).getByRole('columnheader', { name: 'Signs off' })).toBeInTheDocument()
    expect(within(tables[1]!).getByRole('columnheader', { name: 'Question' })).toBeInTheDocument()
  })
})
