import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import HumanResourcesOrganizationPage from './HumanResourcesOrganizationPage'

function renderPage(path = '/hrms/organisation') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/hrms/organisation" element={<HumanResourcesOrganizationPage />} />
        <Route path="/hrms/organisation/:section" element={<HumanResourcesOrganizationPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('HumanResourcesOrganizationPage', () => {
  it('renders the four organization sections and employer empty state', () => {
    renderPage()

    const navigation = screen.getByRole('navigation', { name: 'Organization navigation' })
    for (const label of ['Employers', 'Departments', 'Designations', 'Grades']) {
      expect(within(navigation).getByRole('link', { name: label })).toBeInTheDocument()
    }
    expect(screen.getByRole('heading', { name: 'Employers' })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Search Employers' })).toBeInTheDocument()
    expect(screen.getByText('No organization data is available.')).toBeInTheDocument()
  })

  it('renders only the captured department table columns', () => {
    renderPage('/hrms/organisation/departments')

    const table = screen.getByRole('table')
    for (const column of ['Name', 'Part of', 'Head']) {
      expect(within(table).getByRole('columnheader', { name: column })).toBeInTheDocument()
    }
  })

  it('opens a local department form and validates name without saving', () => {
    renderPage('/hrms/organisation/departments')

    fireEvent.click(screen.getByRole('button', { name: 'New Department' }))
    expect(screen.getByRole('dialog', { name: 'New Department' })).toBeInTheDocument()

    fireEvent.submit(screen.getByRole('form', { name: 'New Department' }))
    expect(screen.getByText('Name is required.')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Name/), { target: { value: 'Operations' } })
    fireEvent.submit(screen.getByRole('form', { name: 'New Department' }))
    expect(screen.getByRole('status')).toHaveTextContent('No record was saved')
  })

  it('does not claim employer fields that were not captured', () => {
    renderPage()

    fireEvent.click(screen.getByRole('button', { name: 'New Employer' }))
    expect(screen.getByText('Employer registration fields were not captured safely in the reference evidence.')).toBeInTheDocument()
  })
})
