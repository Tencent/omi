import { define, render, Component, options, h } from '@/index'

describe('index', () => {
  let parentElement
  //const Empty = () => null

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

  it('preserves the names of SVG elements passed as native children', () => {
    const ns = 'http://www.w3.org/2000/svg'
    class NativeChildren extends Component {
      render({ children }) {
        return <div>{children}</div>
      }
    }
    define('native-svg-children-probe', NativeChildren)
    const host = document.createElement('native-svg-children-probe')
    const svg = document.createElementNS(ns, 'svg')
    const gradient = document.createElementNS(ns, 'linearGradient')
    svg.appendChild(gradient)
    host.appendChild(svg)
    parentElement.appendChild(host)

    const rendered = host.shadowRoot.querySelector('svg').firstElementChild
    expect(rendered.localName).toBe('linearGradient')
    expect(rendered.namespaceURI).toBe(ns)
  })

  it('should render svg', () => {
    class Ele extends Component {
      render() {
        return (
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <polygon points="5,5 195,10 185,185 10,195" fill="red" />
            <foreignObject x="20" y="20" width="160" height="160">
              <div xmlns="http://www.w3.org/1999/xhtml">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed
                mollis mollis mi ut ultricies. Nullam magna ipsum, porta vel dui
                convallis, rutrum imperdiet eros. Aliquam erat volutpat.
              </div>
            </foreignObject>
          </svg>
        )
      }
    }

    define('my-svg', Ele)
    jest.spyOn(Ele.prototype, 'render')
    render(<my-svg />, parentElement)

    expect(Ele.prototype.render).toHaveBeenCalledTimes(1)
    // 注释掉极端/高阶用例
    // expect(Ele.prototype.render).toHaveBeenCalledWith({ 'ignoreAttrs': true, children: [] }, undefined)
    expect(Ele.prototype.render).toHaveReturnedWith(
      expect.objectContaining({ nodeName: 'svg' }),
    )

    expect(parentElement.firstChild.shadowRoot.innerHTML).toBe(
      '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><polygon points="5,5 195,10 185,185 10,195" fill="red"></polygon><foreignObject x="20" y="20" width="160" height="160"><div xmlns="http://www.w3.org/1999/xhtml">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed mollis mollis mi ut ultricies. Nullam magna ipsum, porta vel dui convallis, rutrum imperdiet eros. Aliquam erat volutpat.</div></foreignObject></svg>',
    )
  })
  it('uses the mount node to select the namespace inside an existing SVG', () => {
    parentElement.innerHTML = '<svg><foreignObject></foreignObject></svg>'
    const svg = parentElement.firstChild
    const foreignObject = svg.firstChild

    render(<div>HTML content</div>, foreignObject)
    render(<circle />, svg)

    expect(foreignObject.firstChild.namespaceURI).toBe(
      'http://www.w3.org/1999/xhtml',
    )
    expect(svg.lastChild.namespaceURI).toBe('http://www.w3.org/2000/svg')
  })

  it('adds and removes XML namespaced attributes', () => {
    class XMLText extends Component {
      preserve = true

      render() {
        const attrs = this.preserve ? { 'xml:space': 'preserve' } : {}
        return h('svg', null, h('text', attrs, 'two  spaces'))
      }
    }

    define('xml-space-test', XMLText)
    const root = render(h('xml-space-test'), parentElement)
    const text = root.shadowRoot.querySelector('text')
    const xml = 'http://www.w3.org/XML/1998/namespace'
    expect(text.getAttributeNS(xml, 'space')).toBe('preserve')

    root.preserve = false
    root.update()
    expect(text.hasAttributeNS(xml, 'space')).toBe(false)
    expect(text.hasAttribute('xml:space')).toBe(false)
  })
})
