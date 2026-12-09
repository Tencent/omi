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

test('creates VNodes from shared attributes without modifying them', () => {
  const attributes = Object.freeze({ className: 'shared', children: ['first'] })
  const parent = document.createElement('div')

  render(h('div', attributes), parent)
  render(h('div', attributes, 'second'), parent)
  expect(parent.innerHTML).toBe(
    '<div class="shared">first</div><div class="shared">second</div>',
  )
  expect(attributes).toEqual({ className: 'shared', children: ['first'] })
})

test('renders nested JSX fragments passed in the children property', () => {
  const parent = document.createElement('div')
  const groups = [[<span>first</span>], [<span>second</span>]]
  render(h('div', { children: groups }), parent)
  expect(parent.innerHTML).toBe(
    '<div><span>first</span><span>second</span></div>',
  )
})

test('renders non-array text passed in the children property', () => {
  const parent = document.createElement('div')
  render(h('div', { children: 42 }), parent)
  expect(parent.innerHTML).toBe('<div>42</div>')
})
