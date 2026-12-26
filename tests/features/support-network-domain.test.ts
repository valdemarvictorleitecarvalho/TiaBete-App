import { describe, expect, it, vi } from 'vitest'
import { buildEmergencyUrl, toWhatsAppNumber } from '../../src/features/config/support-network/domain/emergency-message'
import { findContactProblem } from '../../src/features/config/support-network/domain/validate-contact'
import { notifyContact } from '../../src/features/config/support-network/services/notify-contact'

const contact = { id: '1', name: 'Carla', phone: '(11) 91111-2222', address: '' }

describe('emergency message', () => {
  it.each([
    ['(11) 91111-2222', '5511911112222'],
    ['1133334444', '551133334444'],
    ['+55 11 91111-2222', '5511911112222'],
    ['+1 415 555-2671', '14155552671'],
    ['(083) 99999-8888', '5583999998888'],
    ['083 3333-4444', '558333334444'],
    ['0055 83 99999-8888', '5583999998888'],
  ])('dials %s as %s', (phone, number) => {
    expect(toWhatsAppNumber(phone)).toBe(number)
  })

  it.each(['Rua C', ''])('asks for help without guessing where the user is, for address "%s"', (address) => {
    const url = buildEmergencyUrl({ ...contact, address })
    const [base, text] = url.split('?text=')

    expect(base).toBe('https://wa.me/5511911112222')
    expect(decodeURIComponent(text)).toBe('SOS! Estou precisando de ajuda com minha glicemia.')
  })

  it('opens the link in a new tab', () => {
    const open = vi.fn()
    vi.stubGlobal('open', open)

    notifyContact(contact)

    expect(open).toHaveBeenCalledWith(buildEmergencyUrl(contact), '_blank')
  })
})

describe('contact validation', () => {
  const valid = { name: 'Carla', phone: '11911112222', address: '' }

  it.each(['1133334444', '(11) 91111-2222', '+55 11 91111-2222', '+351 912 345 678 901', '(083) 99999-8888', '083 3333-4444'])('accepts %s', (phone) => {
    expect(findContactProblem({ ...valid, phone })).toBeNull()
  })

  it.each(['', '123', '911112222', '1234567890123456', '11911112222 ramal 3', '11+911112222', '083 999-8888'])(
    'refuses "%s"',
    (phone) => {
      expect(findContactProblem({ ...valid, phone })).toMatch('telefone')
    },
  )

  it('requires a name that is not blank', () => {
    expect(findContactProblem({ ...valid, name: '  ' })).toMatch('nome')
  })
})
