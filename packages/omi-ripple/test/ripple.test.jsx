import { Component, define, h, render } from 'omi'
import '@/index'

const click = (el, clientX = 10, clientY = 10) => {
  el.dispatchEvent(new MouseEvent('click', { clientX, clientY, bubbles: true }))
}

describe('o-ripple directive', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('renders a ripple on click and removes it when the animation ends', () => {
    let button
    define('ripple-demo', class extends Component {
      render() {
        return <button o-ripple={{ color: 'rgb(1, 2, 3)' }} ref={(el) => (button = el)}>ripple</button>
      }
    })
    render(<ripple-demo />, document.body)

    expect(button).toBeDefined()
    expect(button.querySelector('.ripple')).toBeNull()

    click(button)

    const ripple = button.querySelector('.ripple')
    expect(ripple).not.toBeNull()
    expect(ripple.style.backgroundColor).toBe('rgb(1, 2, 3)')

    ripple.dispatchEvent(new Event('animationend'))
    expect(button.querySelector('.ripple')).toBeNull()
  })

  it('keeps the host positioned so the ripple can be absolutely placed', () => {
    let host
    define('ripple-static-host', class extends Component {
      render() {
        return <span o-ripple={{ color: 'red' }} ref={(el) => (host = el)}>static</span>
      }
    })
    render(<ripple-static-host />, document.body)

    click(host)

    expect(host.style.position).toBe('relative')
  })
})
