import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

/** Opens Spy with these players on the shared list, at the settings step. */
async function openSpy(names = ['Оля', 'Петро', 'Іра']) {
  localStorage.setItem('razom.players', JSON.stringify(names))
  const view = renderRoute('/games/spy')
  await view.user.click(screen.getByRole('button', { name: 'Нова гра' }))
  await view.user.click(screen.getByRole('button', { name: 'Далі' }))
  return view
}

/** Opens Spy at the last setup step: on a phone, the location categories come after the spies. */
async function openLocations(names?: string[]) {
  const view = await openSpy(names)
  await view.user.click(screen.getByRole('button', { name: 'Далі' }))
  return view
}

describe('SpyPage', () => {
  it('takes players from the shared list and limits spies to a minority', async () => {
    localStorage.setItem('razom.players', JSON.stringify(['Оля', 'Петро', 'Іра']))
    const { user } = renderRoute('/games/spy')
    expect(screen.getByRole('heading', { level: 1, name: 'Шпигун' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    expect(screen.getByRole('textbox', { name: 'Ім’я гравця 3' })).toHaveValue('Іра')
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    expect(screen.getByRole('button', { name: 'Більше: Шпигуни' })).toBeDisabled()
    expect(screen.getByText('Для цієї кількості гравців — 1')).toBeInTheDocument()
  })

  it('needs different names', async () => {
    localStorage.setItem('razom.players', JSON.stringify(['Оля', 'оля', 'Іра']))
    const { user } = renderRoute('/games/spy')
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    await user.click(screen.getByRole('button', { name: 'Далі' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Імена гравців мають бути різними.')
  })

  it('needs at least one location category', async () => {
    const { user } = await openLocations()

    await user.click(screen.getByRole('button', { name: /Класика/ }))

    expect(screen.getByRole('alert')).toHaveTextContent('Обери хоча б одну категорію.')
    expect(screen.getByRole('button', { name: 'Роздати карти' })).toBeDisabled()
  })

  it('deals one card per player, by name, with exactly one spy', async () => {
    const { user } = await openLocations()
    await user.click(screen.getByRole('button', { name: 'Роздати карти' }))

    const seen: string[] = []
    for (const [index, name] of ['Оля', 'Петро', 'Іра'].entries()) {
      expect(
        screen.getByText(
          (_, element) =>
            element?.tagName === 'H1' && element.textContent === `${name} · ${index + 1} з 3`,
        ),
      ).toBeInTheDocument()
      await user.click(
        screen.getByRole('button', { name: `Карта: ${name}. Натисни, щоб відкрити` }),
      )
      const card = screen.getByRole('button', { name: /^(Ти шпигун|Локація: .+)$/ })
      seen.push(card.getAttribute('aria-label') ?? '')
      await user.click(card)
    }

    expect(seen.filter((label) => label === 'Ти шпигун')).toHaveLength(1)
    expect(new Set(seen.filter((label) => label !== 'Ти шпигун')).size).toBe(1)
    expect(screen.getByRole('heading', { name: 'Карти роздано' })).toBeInTheDocument()
  })

  it('reveals the answer only after a second tap', async () => {
    const { user } = await openLocations()
    await user.click(screen.getByRole('button', { name: 'Роздати карти' }))
    for (let number = 1; number <= 3; number++) {
      await user.click(screen.getByRole('button', { name: /Натисни, щоб відкрити/ }))
      await user.click(screen.getByRole('button', { name: /^(Ти шпигун|Локація: .+)$/ }))
    }

    await user.click(screen.getByRole('button', { name: 'Показати локацію і шпигунів' }))
    expect(screen.queryByText(/Шпигун:/)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Гру завершено? Натисни ще раз' }))
    expect(screen.getByText(/Шпигун: (Оля|Петро|Іра)/)).toBeInTheDocument()
  })

  it('hides the spy behind a wrong location until the reveal', async () => {
    localStorage.setItem('razom.players', JSON.stringify(['Оля', 'Петро', 'Іра']))
    const { user } = renderRoute('/games/spy')
    await user.click(screen.getByRole('button', { name: /Таємний шпигун/ }))
    await user.click(screen.getByRole('button', { name: 'Нова гра' }))
    for (let step = 0; step < 2; step++) {
      await user.click(screen.getByRole('button', { name: 'Далі' }))
    }
    await user.click(screen.getByRole('button', { name: 'Роздати карти' }))

    const seen: string[] = []
    for (let number = 1; number <= 3; number++) {
      await user.click(screen.getByRole('button', { name: /Натисни, щоб відкрити/ }))
      expect(screen.getByText(/Можливо, саме ти/)).toBeInTheDocument()
      const card = screen.getByRole('button', { name: /^Локація: / })
      seen.push(card.getAttribute('aria-label')?.replace('Локація: ', '') ?? '')
      await user.click(card)
    }
    const wrong = seen.filter((place) => seen.indexOf(place) === seen.lastIndexOf(place))
    expect(wrong).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Показати локацію і шпигунів' }))
    await user.click(screen.getByRole('button', { name: 'Гру завершено? Натисни ще раз' }))
    const spy = ['Оля', 'Петро', 'Іра'][seen.indexOf(wrong[0] ?? '')]
    expect(screen.getByText(`Шпигун: ${spy}`)).toBeInTheDocument()
    expect(screen.getByText(`Шпигун бачив: ${wrong[0]}`)).toBeInTheDocument()

    // Changing the settings starts from the mode, which is remembered.
    await user.click(screen.getByRole('button', { name: 'Змінити налаштування' }))
    expect(screen.getByRole('button', { name: /Таємний шпигун/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('can stop dealing and go back to settings', async () => {
    const { user } = await openLocations()
    await user.click(screen.getByRole('button', { name: 'Роздати карти' }))
    await user.click(screen.getByRole('button', { name: 'Вийти' }))

    const dialog = screen.getByRole('alertdialog', { name: 'Перервати роздачу?' })
    await user.click(within(dialog).getByRole('button', { name: 'Вийти до налаштувань' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Налаштування гри' })).toBeInTheDocument()
  })

  it('remembers the settings', async () => {
    const seven = ['А', 'Б', 'В', 'Г', 'Ґ', 'Д', 'Е']
    const first = await openSpy(seven)
    await first.user.click(screen.getByRole('button', { name: 'Більше: Шпигуни' }))
    first.unmount()

    await openSpy(seven)
    expect(screen.getByRole('status', { name: 'Шпигуни' })).toHaveTextContent('2')
  })

  it('deals with the Space bar and asks before Esc leaves', async () => {
    const { user } = await openLocations()
    await user.click(screen.getByRole('button', { name: 'Роздати карти' }))

    await user.keyboard(' ')
    expect(screen.getByRole('button', { name: /^(Ти шпигун|Локація: .+)$/ })).toBeInTheDocument()
    await user.keyboard(' ')
    expect(
      screen.getByRole('button', { name: 'Карта: Петро. Натисни, щоб відкрити' }),
    ).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.getByRole('alertdialog', { name: 'Перервати роздачу?' })).toBeInTheDocument()
  })
})
