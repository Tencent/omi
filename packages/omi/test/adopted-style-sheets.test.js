import '@/construct-style-sheets-polyfill'

test('can replace and clear adopted sheets before the host is attached', () => {
  const host = document.createElement('div')
  const root = host.attachShadow({ mode: 'open' })
  const first = new CSSStyleSheet()
  const second = new CSSStyleSheet()

  root.adoptedStyleSheets = [first]
  root.adoptedStyleSheets = [second]
  expect(root.adoptedStyleSheets).toEqual([second])
  root.adoptedStyleSheets = []
  document.body.appendChild(host)
  expect(root.adoptedStyleSheets).toEqual([])
  expect(root.querySelector('style')).toBeNull()
})
