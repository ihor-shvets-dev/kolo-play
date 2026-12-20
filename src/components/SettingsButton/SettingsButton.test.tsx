import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderRoute } from '../../test/renderRoute'

async function openSettings(path = '/') {
  const rendered = renderRoute(path)
  await rendered.user.click(screen.getByRole('button', { name: 'Налаштування застосунку' }))
  return { ...rendered, dialog: screen.getByRole('dialog', { name: 'Налаштування' }) }
}

describe('Settings', () => {
  it('switches to English and remembers the choice', async () => {
    const { user, dialog } = await openSettings()

    await user.click(within(dialog).getByRole('button', { name: 'English' }))

    expect(screen.getByRole('heading', { name: 'Best on a phone' })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'English' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(localStorage.getItem('razom.language')).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('turns the sound off and saves it', async () => {
    const { user, dialog } = await openSettings()
    const sound = within(dialog).getByRole('switch', { name: /Звук/ })
    expect(sound).toBeChecked()

    await user.click(sound)

    expect(sound).not.toBeChecked()
    expect(JSON.parse(localStorage.getItem('razom.settings') ?? '{}')).toMatchObject({
      sound: false,
    })
  })

  it('shows who is at the table and links to the players screen', async () => {
    localStorage.setItem('razom.players', JSON.stringify(['Оля', 'Тарас', '']))
    const { user, dialog, router } = await openSettings()
    expect(within(dialog).getByText('Гравців: 2 · команд: 0')).toBeInTheDocument()

    await user.click(within(dialog).getByRole('link', { name: 'Змінити гравців і команди' }))

    expect(router.state.location.pathname).toBe('/players')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the version and a way to check for updates', async () => {
    const { dialog } = await openSettings()

    expect(within(dialog).getByText(/^Версія \d+\.\d+\.\d+ · \w+ · /)).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Перевірити оновлення' })).toBeEnabled()
  })

  it('closes with its close button', async () => {
    const { user, dialog } = await openSettings()

    await user.click(within(dialog).getByRole('button', { name: 'Закрити налаштування' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
