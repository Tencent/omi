import {
  define,
  render,
  Component,
  cloneElement,
  createRef,
  getHost,
  h,
} from '@/index'

test('cloneElement should return a cloned vnode with updated props', () => {
  // 创建一个虚拟节点
  const vnode = {
    nodeName: 'div',
    attributes: {
      id: 'myDiv',
      className: 'container',
    },
    children: ['Hello, World!'],
  }

  // 更新属性
  const props = {
    className: 'updated-container',
    style: { color: 'red' },
  }

  // 调用 cloneElement 函数
  const clonedVnode = cloneElement(vnode, props)

  // 断言返回的虚拟节点与预期相等
  expect(clonedVnode).toEqual({
    nodeName: 'div',
    attributes: {
      id: 'myDiv',
      className: 'updated-container',
      style: { color: 'red' },
      ignoreAttrs: true,
      key: undefined,
    },
    children: ['Hello, World!'],
  })
})

test('cloneElement should return a cloned vnode with updated children', () => {
  // 创建一个虚拟节点
  const vnode = {
    nodeName: 'div',
    attributes: {
      id: 'myDiv',
      className: 'container',
    },
    children: ['Hello, World!'],
  }

  // 更新子节点
  const newChildren = ['Hello, Jest!']

  // 调用 cloneElement 函数
  const clonedVNode = cloneElement(vnode, {}, newChildren)

  // 断言返回的虚拟节点与预期相等
  expect(clonedVNode).toEqual({
    nodeName: 'div',
    attributes: {
      id: 'myDiv',
      className: 'container',
      ignoreAttrs: true,
      key: undefined,
    },
    children: ['Hello, Jest!'],
  })
})

test('renders nested fragment arrays in child order', () => {
  const parent = document.createElement('div')
  const groups = ['first', 'second'].map((label) => [
    <span key={label}>{label}</span>,
  ])

  render(
    <div>
      <>{groups}</>
      <span>third</span>
    </div>,
    parent,
  )

  expect(parent.innerHTML).toBe(
    '<div><span>first</span><span>second</span><span>third</span></div>',
  )
})

test('renders a single root after an empty array', () => {
  define(
    'test-empty-fragment-root',
    class extends Component {
      show = false

      render() {
        return this.show ? <span>Loaded</span> : []
      }
    },
  )

  const parent = document.createElement('div')
  document.body.appendChild(parent)
  try {
    const element = render(<test-empty-fragment-root />, parent)
    expect(element.shadowRoot.textContent).toBe('')
    element.show = true
    element.update()
    expect(element.shadowRoot.innerHTML).toBe('<span>Loaded</span>')
  } finally {
    parent.remove()
  }
})
