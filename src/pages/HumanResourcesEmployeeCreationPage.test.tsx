import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import HumanResourcesEmployeeCreationPage from './HumanResourcesEmployeeCreationPage'

describe('HumanResourcesEmployeeCreationPage', () => {
  it('renders the observed employee fields without enabling data entry or persistence', () => {
    render(
      <MemoryRouter initialEntries={['/hrms/employees/new']}>
        <HumanResourcesEmployeeCreationPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Employees' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'New employee' })).toBeInTheDocument()

    const fullName = screen.getByRole('textbox', { name: /Full name/ })
    expect(fullName).toBeDisabled()
    expect(fullName).toHaveAttribute('required')
    expect(fullName).toHaveAttribute('aria-required', 'true')

    for (const label of [
      'Login',
      'Employer registration',
      'Visa sponsor',
      'Work location',
      'Designation',
      'Department',
      'Reports to',
      'Joining date',
      'Mobile',
      'Work email',
      'Nationality',
      'Arabic name',
      'Known as',
      'Gender',
      'Date of birth',
      'Marital status',
      'Work schedule',
      'Grade',
      'Person id in WPS (labour card or employee card)',
      'Personal email',
      'Home address',
      'Emergency contact name',
      'Emergency contact phone',
      'Their relationship',
      'Paid by',
      'Bank or exchange house',
      'IBAN',
      'Card or account number',
      'Commission on own sales (%)',
      'Bank or exchange house routing code (9 digits)',
    ]) {
      expect(screen.getByLabelText(label)).toBeDisabled()
    }

    expect(screen.getByLabelText('Make a user of this application')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'New employee' })).toBeDisabled()
    expect(screen.getByRole('note')).toHaveTextContent('No employee records or dropdown options are loaded')
  })

  it('returns to the HR overview without submitting the preview form', () => {
    render(
      <MemoryRouter initialEntries={['/hrms/employees/new']}>
        <Routes>
          <Route path="/hrms/employees/new" element={<HumanResourcesEmployeeCreationPage />} />
          <Route path="/hrms" element={<h1>HR overview destination</h1>} />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('link', { name: 'Back to HR overview' }))

    expect(screen.getByRole('heading', { name: 'HR overview destination' })).toBeInTheDocument()
  })
})
