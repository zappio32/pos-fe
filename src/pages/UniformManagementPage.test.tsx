import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import UniformManagementPage from './UniformManagementPage'

function renderPage(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <UniformManagementPage />
    </MemoryRouter>,
  )
}

describe('UniformManagementPage', () => {
  it('renders the observed overview headings and links to documented destinations', () => {
    renderPage('/uniform')

    expect(screen.getByRole('heading', { name: 'Where uniform stands' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Where to go' })).toBeInTheDocument()
    const navigation = screen.getByRole('navigation', { name: 'Uniform navigation' })
    expect(within(navigation).getByRole('link', { name: 'Catalogue' })).toHaveAttribute('href', '/uniform/catalog')
    expect(within(navigation).getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/uniform/settings')
  })

  it('renders catalogue headings and routes the New uniform action to its field preview', () => {
    renderPage('/uniform/catalog')

    const table = screen.getByRole('table')
    for (const column of ['Name', 'Category', 'Who may wear it', 'Sizes', 'Stock']) {
      expect(within(table).getByRole('columnheader', { name: column })).toBeInTheDocument()
    }

    fireEvent.click(screen.getByRole('link', { name: 'New uniform' }))
    expect(screen.getByRole('heading', { name: 'New uniform' })).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toBeDisabled()
    expect(screen.getByLabelText('Name')).toHaveAttribute('required')
    expect(screen.getByLabelText('Default reorder point per size')).toBeDisabled()
    expect(screen.getByRole('note')).toHaveTextContent('No uniform data is loaded')
  })

  it('keeps the observed policy form non-mutating', () => {
    renderPage('/uniform/policies/new')

    expect(screen.getByLabelText('Policy name')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
  })

  it('renders the observed campaign help without implying that launch is implemented', () => {
    renderPage('/uniform/campaigns')

    expect(screen.getByText(/Reference help: A one-off hand-out campaign/)).toBeInTheDocument()
    expect(screen.getByText('No campaigns')).toBeInTheDocument()
  })

  it('keeps campaign form fields and its observed save control non-mutating', () => {
    renderPage('/uniform/campaigns/new')

    expect(screen.getByRole('heading', { name: 'New uniform campaign' })).toBeInTheDocument()
    expect(screen.getByLabelText('Starts')).toBeDisabled()
    expect(screen.getByLabelText('Ends')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
  })

  it('renders known empty states without introducing employee or uniform sample rows', () => {
    renderPage('/uniform/measurements')

    const table = screen.getByRole('table')
    expect(within(table).getByRole('columnheader', { name: 'Employee' })).toBeInTheDocument()
    expect(within(table).queryByRole('rowgroup')).toBeInTheDocument()
    expect(within(table).queryAllByRole('row')).toHaveLength(1)

    renderPage('/uniform/requests')
    expect(screen.getByText('No requests')).toBeInTheDocument()
    expect(screen.getByLabelText('Employee')).toBeDisabled()
    expect(screen.getByLabelText('Size')).toBeDisabled()
  })
})
