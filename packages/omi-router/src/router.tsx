import { h, render } from 'omi'
import './router-view'
import { Route, RouterView } from './router-view'

type Module = { default: string }
type CSSItem = CSSStyleSheet | Module | string

export class Router {
  el: RouterView

  constructor(options: { routes: Route[]; renderTo: string; css?: CSSItem[]; base?: string, hash?: boolean}) {
    this.el = render(
      <router-view
        onInstall={(evt: CustomEvent) => {
          // @ts-ignore
          evt.detail.constructor.css = options.css
        }}
        routes={options.routes}
        base={options.base}
        hash={options.hash}
      />,
      options.renderTo,
    )
  }

  // 这些状态由 router-view 在每次导航时写入，Router 只做读取转发；
  // 之前这里各自初始化成空值且从不赋值，导致 router.params / router.query 永远是空的。
  get params(): Record<string, unknown> {
    return this.el.params
  }

  get query(): Record<string, unknown> {
    return this.el.query
  }

  get hash(): string {
    return this.el.hash
  }

  get currentRoute(): Route | null {
    return this.el.currentRoute
  }

  beforeEach(callback: Function) {
    this.el.beforeEach(callback)
  }

  afterEach(callback: Function) {
    this.el.afterEach(callback)
  }

  push(path: string) {
    this.el.push(path)
  }

  replace(path: string) {
    this.el.replace(path)
  }

  go(n: number) {
    this.el.go(n)
  }

  back() {
    this.el.back()
  }

  forward() {
    this.el.forward()
  }
}
