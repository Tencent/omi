import { aTimeout, expect } from '@open-wc/testing'
import { h, render } from 'omi'
import '../dist/index.es.js'

describe('omi-transition', () => {
  it('preserves each initially hidden element’s own display', async () => {
    const host = document.createElement('div')
    document.body.appendChild(host)
    try {
      const elements = ['flex', 'grid'].map(display => render(h('div', {
        show: 'false',
        style: { display },
        'o-transition': { name: 'fade' },
      }, display), host))
      await aTimeout(10)
      expect(elements.map(element => element.style.display)).to.deep.equal(['none', 'none'])

      for (const element of elements) element.setAttribute('show', 'true')
      await aTimeout(10)
      expect(elements.map(element => element.style.display)).to.deep.equal(['flex', 'grid'])
    } finally {
      host.remove()
    }
  })
})
