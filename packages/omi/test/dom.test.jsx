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

  it('selects every value in a controlled multiple select', () => {
    class SelectProbe extends Component {
      values = ['a', 'c']
      render() {
        return (
          <select value={this.values} multiple>
            <option value="a">A</option>
            <optgroup label="More">
              <option value="b">B</option>
              <option value="c">C</option>
            </optgroup>
          </select>
        )
      }
    }
    define('multiple-select-probe', SelectProbe)
    const el = render(<multiple-select-probe />, parentElement)
    const select = el.shadowRoot.querySelector('select')
    const selected = () =>
      Array.from(select.selectedOptions, (option) => option.value)
    expect(selected()).toEqual(['a', 'c'])
    el.values = ['b']
    el.update()
    expect(selected()).toEqual(['b'])
    el.values = []
    el.update()
    expect(selected()).toEqual([])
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
})
