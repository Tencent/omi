import { registerDirective } from 'omi'
import autoAnimate from '@formkit/auto-animate'

type Options = Parameters<typeof autoAnimate>[1] | boolean | null

const animations = new WeakMap<HTMLElement, ReturnType<typeof autoAnimate>>()

registerDirective('auto-animate', (element: HTMLElement, options: Options) => {
  if (options === false || options == null) {
    animations.get(element)?.disable()
    return
  }

  animations.set(element, autoAnimate(element, options === true ? undefined : options))
})
