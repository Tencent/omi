import { define, render, Component, h, tag, createRef } from '@/index'

import { genNode } from './gen-node'

describe('dom', () => {
  let parentElement

  beforeAll(() => {
    parentElement = document.createElement('div')
    document.body.appendChild(parentElement)
  })

  beforeEach(() => {
    parentElement.innerHTML = ''
  })

  afterAll(() => {
    parentElement.parentNode.removeChild(parentElement)
    parentElement = null
  })

  it('base', () => {
    class Ele extends Component {
      render(props) {
        return <div style={{ color: 'red' }}>a</div>
      }
    }

    const node = genNode()
    define(node.name, Ele)
    render(<node.name />, parentElement)

    expect(parentElement.firstChild.shadowRoot.innerHTML).toBe(
      '<div style="color: red;">a</div>',
    )
  })

  it('preserves explicit false ARIA states on native elements', () => {
    class AriaToggle extends Component {
      render({ expanded }) {
        return <button aria-expanded={expanded} disabled={expanded} />
      }
    }

    const node = genNode()
    define(node.name, AriaToggle)
    const instance = render(<node.name expanded={false} />, parentElement)
    const button = instance.shadowRoot.querySelector('button')
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(button.disabled).toBe(false)

    instance.props.expanded = true
    instance.update()
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.disabled).toBe(true)

    instance.props.expanded = undefined
    instance.update()
    expect(button.hasAttribute('aria-expanded')).toBe(false)
  })

  it('preserves explicit translation choices and inherits when omitted', () => {
    class Translatable extends Component {
      translateValue = false

      render() {
        return (
          <div translate="yes">
            <span translate={this.translateValue}>Product</span>
          </div>
        )
      }
    }

    const node = genNode()
    define(node.name, Translatable)
    const instance = render(<node.name />, parentElement)
    const label = instance.shadowRoot.querySelector('span')
    expect(label.getAttribute('translate')).toBe('no')
    expect(label.translate).toBe(false)

    instance.translateValue = 'no'
    instance.update()
    expect(label.translate).toBe(false)

    instance.translateValue = true
    instance.update()
    expect(label.getAttribute('translate')).toBe('yes')
    expect(label.translate).toBe(true)

    instance.translateValue = undefined
    instance.update()
    expect(label.hasAttribute('translate')).toBe(false)
    expect(label.translate).toBe(true)
  })

  it('createRef', () => {
    class Ele extends Component {
      myRef = createRef()

      installed() {
        expect(this.myRef.current.nodeName).toBe('DIV')
      }
      render(props) {
        return (
          <div ref={this.myRef} style={{ color: 'red' }}>
            a
          </div>
        )
      }
    }

    const node = genNode()
    define(node.name, Ele)
    render(<node.name />, parentElement)
  })

  it('unsafeHTML', () => {
    class Ele extends Component {
      content = '<span>abc</span>'

      render(props) {
        return <div unsafeHTML={this.content}>a</div>
      }
    }

    const node = genNode()
    define(node.name, Ele)
    render(<node.name />, parentElement)

    expect(parentElement.firstChild.shadowRoot.innerHTML).toBe(
      '<div><span>abc</span></div>',
    )
  })

  it('form', () => {
    class Ele extends Component {
      state = {
        show: true,
        value1: 'volvo',
        value2: '',
      }

      installed() {
        this.state.show = false
        this.update()
      }

      render(props) {
        return (
          <div>
            {this.state.show && (
              <select
                id="cars"
                value={this.state.value1}
                onChange={this.onChange}
                name="cars"
              >
                <option value="volvo">Volvo</option>
                <option value="saab">Saab</option>
                <option value="mercedes">Mercedes</option>
                <option value="audi">Audi</option>
              </select>
            )}

            <select id="cars2" value={this.state.value2} name="cars">
              <option value="volvo">Volvo</option>
              <option value="saab">Saab</option>
              <option value="mercedes">Mercedes</option>
              <option value="audi">Audi</option>
            </select>
          </div>
        )
      }
    }

    const node = genNode()
    define(node.name, Ele)
    render(<node.name />, parentElement)

    expect(
      parentElement.firstChild.shadowRoot.querySelector('select').value,
    ).toBe('')
  })

  it('updates an existing text node when the numeric value has a different spelling', () => {
    class TextProbe extends Component {
      value = '01'
      render() {
        return <span>{this.value}</span>
      }
    }
    define('numeric-text-probe', TextProbe)
    const element = render(<numeric-text-probe />, parentElement)
    const span = element.shadowRoot.querySelector('span')
    const text = span.firstChild
    expect(text.nodeValue).toBe('01')

    element.value = 1
    element.update()

    expect(span.firstChild).toBe(text)
    expect(text.nodeValue).toBe('1')
  })

  it('string style', () => {
    class Ele extends Component {
      render(props) {
        return <div style="color: red">a</div>
      }
    }

    const node = genNode()
    define(node.name, Ele)
    render(<node.name />, parentElement)

    expect(parentElement.firstChild.shadowRoot.innerHTML).toBe(
      '<div style="color: red;">a</div>',
    )
  })

  it('class', () => {
    class Ele extends Component {
      render(props) {
        return (
          <div class="a" style="color: red">
            a
          </div>
        )
      }
    }

    const node = genNode()
    define(node.name, Ele)
    render(<node.name />, parentElement)

    expect(parentElement.firstChild.shadowRoot.innerHTML).toBe(
      '<div class="a" style="color: red;">a</div>',
    )
  })

  it('className', () => {
    class Ele extends Component {
      render(props) {
        return (
          <div className="a" style="color: red">
            a
          </div>
        )
      }
    }

    const node = genNode()
    define(node.name, Ele)
    render(<node.name />, parentElement)

    expect(parentElement.firstChild.shadowRoot.innerHTML).toBe(
      '<div class="a" style="color: red;">a</div>',
    )
  })

  it('applies an input type change before the controlled value', () => {
    class SwitchingInput extends Component {
      kind = 'number'
      value = '17'

      render() {
        return <input value={this.value} type={this.kind} />
      }
    }

    define('switching-input-type', SwitchingInput)
    const wrapper = render(<switching-input-type />, parentElement)
    const input = wrapper.shadowRoot.querySelector('input')
    expect(input.value).toBe('17')

    wrapper.kind = 'text'
    wrapper.value = 'unlisted'
    wrapper.update()
    expect(input.type).toBe('text')
    expect(input.value).toBe('unlisted')

    wrapper.kind = 'number'
    wrapper.value = '21'
    wrapper.update()
    expect(input.type).toBe('number')
    expect(input.value).toBe('21')
  })

})
