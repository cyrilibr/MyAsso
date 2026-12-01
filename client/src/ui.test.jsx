import React from 'react'
import { describe, it, expect, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { Badge, Empty, OpenBadge, Pagination } from './ui.jsx'
afterEach(cleanup)
describe('shared accessible components', () => {
  it('renders application and recruitment labels as text', () => {
    render(<><Badge status='FORM_VALIDATED' /><OpenBadge value={false} /></>)
    expect(screen.getByText('Formulaire validé')).toBeTruthy()
    expect(screen.getByText('Recrutement fermé')).toBeTruthy()
  })
  it('renders a meaningful empty state', () => {
    render(<Empty>Aucune candidature.</Empty>)
    expect(screen.getByText('Aucune candidature.')).toBeTruthy()
  })
  it('disables pagination at its boundaries', () => {
    render(<Pagination page={1} limit={12} total={1} setPage={() => {}} />)
    expect(screen.getByRole('button', { name: 'Précédent' }).disabled).toBe(true)
    expect(screen.getByRole('button', { name: 'Suivant' }).disabled).toBe(true)
  })
})
