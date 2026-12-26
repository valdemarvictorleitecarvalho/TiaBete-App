import { describe, expect, it, vi } from 'vitest'
import { buildEmergencyUrl, toWhatsAppNumber } from '../../src/features/config/support-network/domain/emergency-message'
import { createContactsRepository } from '../../src/features/config/support-network/services/contacts-repository'
import { notifyContact } from '../../src/features/config/support-network/services/notify-contact'

const contact = { id: '1', name: 'Carla', phone: '(11) 91111-2222', address: '' }

describe('emergency message', () => {
  it.each([
    ['(11) 91111-2222', '5511911112222'],
    ['1133334444', '551133334444'],
    ['+55 11 91111-2222', '5511911112222'],
  ])('dials %s as %s', (phone, number) => {
    expect(toWhatsAppNumber(phone)).toBe(number)
  })

  it.each([
    ['Rua C', 'casa/trabalho'],
    ['', 'uma emergência'],
  ])('tells where the user is for address "%s"', (address, place) => {
    const url = buildEmergencyUrl({ ...contact, address })

    expect(url).toContain('https://wa.me/5511911112222?text=')
    expect(decodeURIComponent(url)).toContain(`Estou em: ${place}.`)
  })

  it('opens the link in a new tab', () => {
    const open = vi.fn()
    vi.stubGlobal('open', open)

    notifyContact(contact)

    expect(open).toHaveBeenCalledWith(buildEmergencyUrl(contact), '_blank')
  })
})

describe('contacts repository', () => {
  const data = { name: 'Carla', phone: '1', address: '' }

  it('adds and removes contacts', () => {
    const repository = createContactsRepository()

    repository.add(data)
    repository.add({ ...data, name: 'Bia' })
    const [carla, bia] = repository.list()
    repository.remove(carla.id)

    expect(carla).toEqual({ ...data, id: expect.any(String) })
    expect(repository.list()).toEqual([bia])
  })

  it('starts empty on every instance', () => {
    createContactsRepository().add(data)

    expect(createContactsRepository().list()).toEqual([])
  })
})
