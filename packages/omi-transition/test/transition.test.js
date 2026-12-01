import { aTimeout, expect } from '@open-wc/testing'
import { h, render } from 'omi'
import '../dist/index.es.js'

describe('omi-transition', () => {
  it('waits for the transitioning element instead of a descendant', async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    try {
      let finishEnter
      let finishLeave
      let afterLeave = 0
      const entered = new Promise(resolve => { finishEnter = resolve })
      const leaving = new Promise(resolve => { finishLeave = resolve })
      const element = render(h('div', {
        show: 'true',
        'o-transition': {
          name: 'fade',
          enter: finishEnter,
          leave: finishLeave,
          afterLeave: () => { afterLeave++ },
        },
      }, h('span', null, 'child')), host)
      await entered

      element.setAttribute('show', 'false')
      await leaving
      const child = element.firstElementChild
      child.dispatchEvent(new Event('transitionend', { bubbles: true }))
      child.dispatchEvent(new Event('animationend', { bubbles: true }))
      await aTimeout(0)
      expect(afterLeave).to.equal(0)
      expect(element.style.display).not.to.equal('none')
      expect(element.classList.contains('fade-leave-active')).to.equal(true)

      element.dispatchEvent(new Event('transitionend', { bubbles: true }))
      await aTimeout(0)
      expect(afterLeave).to.equal(1)
      expect(element.style.display).to.equal('none')
    } finally {
      host.remove()
    }
  })
})
