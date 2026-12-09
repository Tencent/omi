type Subscriber = (() => void) & { done?: boolean; computedInstance: any }

let activeEffect: Computed<unknown> | Effect | null = null
let isBatching = false
let batchDepth = 0
let pendingSubscribers: Set<Subscriber> = new Set()

export interface Component {
  queuedUpdate: () => void
  [key: string]: any
  _tempActiveUpdateFnName?: string
}

let activeComponent: Component | null = null

export function setActiveComponent(
  component: Component,
  updateFnName?: string,
): void {
  activeComponent = component
  activeComponent._tempActiveUpdateFnName = updateFnName || 'queuedUpdate'
}

export function clearActiveComponent(): void {
  activeComponent = null
}

export function getActiveComponent(): Component | null {
  return activeComponent
}

export class Signal<T> {
  private _value: T
  private subscribers: Set<Subscriber> = new Set()
  depsComponents = new Set<Component>()
  private notifying = false

  constructor(value: T) {
    this._value = value
  }

  get value(): T {
    if (!this.notifying || activeEffect instanceof Computed) {
      activeEffect?.addDependency(this)
    }

    const component = getActiveComponent()
    if (component) this.depsComponents.add(component)
    return this._value
  }

  set value(newValue: T) {
    // 修改前也有 hook？
    if (newValue !== this._value) {
      this._value = newValue
      this.update()
    }
  }

  peek(): T {
    return this._value
  }

  update(): void {
    try {
      this.notify()
      this.depsComponents.forEach(
        (component) => component[component._tempActiveUpdateFnName!]?.(),
      )
    } finally {
      // 信号值修改后 hook，重置已经执行的 effect。订阅者抛错时也必须复位，
      // 否则 done 停在 true，这个 effect 之后再也不会被触发（静默失效）
      this.subscribers.forEach((callback) => {
        // 重置计算属性的 subscribers，防止不依赖 signal 但依赖 computed的 effect不执行
        if (callback.computedInstance) {
          callback.computedInstance.subscribers.forEach((cb: Subscriber) => {
            cb.done = false
          })
        }
        callback.done = false
      })
    }
  }

  subscribe(callback: Subscriber): void {
    this.subscribers.add(callback)
  }

  unsubscribe(callback: Subscriber): void {
    this.subscribers.delete(callback)
  }

  private notify(): void {
    if (isBatching) {
      this.subscribers.forEach((callback) => pendingSubscribers.add(callback))
    } else {
      this.notifying = true
      try {
        this.subscribers.forEach((callback) => {
          if (typeof callback === 'function' && !callback.done) {
            callback.done = true
            callback()
          }
        })
      } finally {
        // 订阅者抛错也要复位：残留的 notifying 会让这个信号之后再也不登记依赖，
        // 反应式更新会静默失效
        this.notifying = false
      }
    }
  }
}

export class Computed<T> {
  private computeFn: () => T
  private _value: T
  private dependencies: Set<Signal<unknown> | Computed<unknown>> = new Set()
  private subscribers: Set<Subscriber> = new Set()
  depsComponents = new Set<Component>()
  private notifying = false

  constructor(computeFn: () => T) {
    this.computeFn = computeFn
    this._value = this.compute()
  }

  get value(): T {
    if (!this.notifying || activeEffect instanceof Computed) {
      activeEffect?.addDependency(this)
    }
    const component = getActiveComponent()
    if (component) this.depsComponents.add(component)
    return this._value
  }

  peek(): T {
    return this._value
  }

  private compute(): T {
    const previousEffect = activeEffect
    const previousDependencies = this.dependencies
    const callback = this.recompute as Subscriber
    this.dependencies = new Set()
    activeEffect = this
    try {
      const value = this.computeFn()
      for (const dep of previousDependencies) {
        if (!this.dependencies.has(dep)) dep.unsubscribe(callback)
      }
      return value
    } catch (error) {
      for (const dep of this.dependencies) {
        if (!previousDependencies.has(dep)) dep.unsubscribe(callback)
      }
      this.dependencies = previousDependencies
      throw error
    } finally {
      activeEffect = previousEffect
    }
  }

  private recompute = (): void => {
    const newValue = this.compute()
    if (newValue !== this._value) {
      this._value = newValue
      this.notify()
      this.depsComponents.forEach(
        (component) => component[component._tempActiveUpdateFnName!]?.(),
      )
    }
  }

  subscribe(callback: Subscriber): void {
    if (callback) {
      this.subscribers.add(callback)
    }
  }

  unsubscribe(callback: Subscriber): void {
    this.subscribers.delete(callback)
  }

  private notify(): void {
    if (isBatching) {
      this.subscribers.forEach((callback) => pendingSubscribers.add(callback))
    } else {
      this.notifying = true
      try {
        this.subscribers.forEach((callback) => {
          if (!callback.done) {
            callback.done = true
            callback()
          }
        })
      } finally {
        this.notifying = false
      }
    }
  }

  addDependency(dep: Signal<unknown> | Computed<unknown>): void {
    if (this.dependencies.has(dep)) return
    if (dep instanceof Computed && dep.dependsOn(this)) {
      throw new Error('Circular computed dependency')
    }

    this.dependencies.add(dep)
    dep.subscribe(this.recompute as Subscriber)
    ;(this.recompute as Subscriber).computedInstance = this
  }

  private dependsOn(target: Computed<unknown>): boolean {
    const pending: Computed<unknown>[] = [this]
    const visited = new Set<Computed<unknown>>()
    for (const next of pending) {
      if (next === target) return true
      if (visited.has(next)) continue
      visited.add(next)
      for (const dep of next.dependencies) {
        if (dep instanceof Computed) pending.push(dep)
      }
    }
    return false
  }
}

export class Effect {
  private effectFn: () => void
  private dependencies: Set<Signal<unknown> | Computed<unknown>> = new Set()
  private disposed = false

  constructor(effectFn: () => void) {
    this.effectFn = effectFn
    try {
      this.run()
    } catch (error) {
      this.dispose()
      throw error
    }
  }

  run = (): void => {
    if (this.disposed) return
    const previousEffect = activeEffect
    activeEffect = this
    try {
      this.effectFn()
    } finally {
      // effectFn 抛错也要还原，否则残留的 activeEffect 会把之后普通读取的依赖
      // 全部记到这个已经出错的 effect 上
      activeEffect = previousEffect
    }
  }

  addDependency(dep: Signal<unknown> | Computed<unknown>): void {
    if (this.disposed) return
    this.dependencies.add(dep)
    ;(this.run as any).effectInstance = this
    dep.subscribe(this.run as unknown as Subscriber)
  }

  private cleanup(): void {
    this.dependencies.forEach((dep) =>
      dep.unsubscribe(this.run as unknown as Subscriber),
    )
    this.dependencies.clear()
  }

  dispose(): void {
    this.cleanup()
    this.disposed = true
  }
}

// Factory functions
export function signal<T>(value: T): Signal<T> {
  return new Signal(value)
}

export function computed<T>(computeFn: () => T): Computed<T> {
  return new Computed(computeFn)
}

export function effect(effectFn: () => void): () => void {
  const eff = new Effect(effectFn)
  return () => eff.dispose()
}

export function batch(fn: () => void): void {
  batchDepth++
  isBatching = true
  try {
    fn()
  } finally {
    batchDepth--
    // 只有最外层 batch 结束才刷新：内层提前刷新会让 effect 观察到批量的中间值，
    // 而且会把 isBatching 置回 false，导致外层后续的赋值不再被批量处理。
    if (batchDepth === 0) {
      isBatching = false
      try {
        pendingSubscribers.forEach((callback) => {
          if (!callback.done) {
            callback.done = true
            callback()
          }
        })
      } finally {
        pendingSubscribers.forEach((callback) => {
          callback.done = false
        })
        pendingSubscribers.clear()
      }
    }
  }
}

export type SignalObject<T> = {
  [K in keyof T]: Signal<T[K]>
}

export function signalObject<T>(initialValues: T): SignalObject<T> {
  const signals = Object.entries(initialValues as object).reduce(
    (acc, [key, value]) => {
      acc[key] = signal<T[keyof T]>(value as T[keyof T])
      return acc
    },
    {} as { [key: string]: Signal<T[keyof T]> },
  )

  return signals as SignalObject<T>
}
