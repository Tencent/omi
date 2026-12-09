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

test('cloneElement uses children supplied in props when no positional children are supplied', () => {
  const original = h('span', null, 'old')
  const clone = cloneElement(original, { children: ['new'] })
  expect(clone.children).toEqual(['new'])
  expect(original.children).toEqual(['old'])
  expect(
    cloneElement(original, { children: ['new'] }, 'positional').children,
  ).toEqual(['positional'])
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
