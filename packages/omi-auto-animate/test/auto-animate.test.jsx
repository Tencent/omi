import { registerDirective } from 'omi'
import autoAnimate from '@formkit/auto-animate'
import '@/index'

jest.mock('omi', () => ({ registerDirective: jest.fn() }))
jest.mock('@formkit/auto-animate', () => ({ __esModule: true, default: jest.fn() }))

test('removing and adding the directive disables and restores animation', () => {
  const bind = registerDirective.mock.calls[0][1]
  const parent = document.createElement('div')
  const disable = jest.fn()
  autoAnimate.mockReturnValue({ disable })

  bind(parent, true)
  expect(autoAnimate).toHaveBeenCalledTimes(1)

  bind(parent, undefined)
  expect(disable).toHaveBeenCalledTimes(1)
  expect(autoAnimate).toHaveBeenCalledTimes(1)

  const options = { duration: 120 }
  bind(parent, options)
  expect(autoAnimate).toHaveBeenLastCalledWith(parent, options)
})
