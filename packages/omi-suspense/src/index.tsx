import { define, Component, h, VNode } from 'omi'

interface Props {
  imports: Promise<unknown>[]
  data: Function | null
  minLoadingTime: number
  customRender: (results: unknown[]) => VNode | VNode[]
  beforePending: (component: Component) => Promise<void>
  pending: () => (VNode | VNode[]) | VNode | VNode[]
  fallback: (error: unknown, results: unknown[]) => (VNode | VNode[]) | VNode | VNode[]
}

/**
 * Omi Suspense component
 */
define(
  'o-suspense',
  class extends Component<Props> {
    results: unknown[] | null = null
    error: unknown
    install() {
      this.handleTasks(this.props.imports)
    }

    receiveProps() {
      this.handleTasks(this.props.imports)
      return false
    }

    state = 'pending'

    static defaultProps = {
      imports: [],
      data: null,
      minLoadingTime: 0,
    }

    timeout: NodeJS.Timeout | null = null

    isUninstalled = false

    private taskVersion = 0

    uninstall() {
      this.isUninstalled = true
      if (this.timeout !== null) {
        clearTimeout(this.timeout)
        this.timeout = null
      }
    }
    /**
     * Handles the tasks of components and updates the state accordingly
     * @param imports - Array of import promises
     */
    async handleTasks(imports: Promise<unknown>[]) {
      const version = ++this.taskVersion
      const isCurrent = () => !this.isUninstalled && version === this.taskVersion
      if (this.timeout !== null) {
        clearTimeout(this.timeout)
        this.timeout = null
      }

      try {
        if (this.props.beforePending) {
          // A superseded run may never reach Promise.all after the hook.
          for (const task of imports) void Promise.resolve(task).catch(() => {})
          await this.props.beforePending(this)
          if (!isCurrent()) return
        }

        const startTime = Date.now()
        const tasks = [...imports]
        if (this.props.data) {
          try {
            tasks.push(this.props.data())
          } catch (error) {
            tasks.push(Promise.reject(error))
          }
        }
        if (tasks.length === 0) {
          this.results = []
          this.state = 'resolve'
          this.update()
          return
        }

        this.state = 'pending'
        this.fire('pending')
        this.update()

        const results = await Promise.all(tasks)
        if (!isCurrent()) return
        this.results = results
        const delay = Math.max(0, this.props.minLoadingTime - (Date.now() - startTime))
        // Allow pending module initialization to complete before exposing the results.
        this.timeout = setTimeout(() => {
          if (!isCurrent()) return
          this.timeout = null
          this.state = 'resolve'
          this.fire('resolve')
          this.fire('loaded', results)
          this.fire('data-loaded', results[results.length - 1])
          this.update()
        }, delay)
      } catch (error) {
        if (!isCurrent()) return
        console.error(error)
        this.error = error
        this.state = 'fallback'
        this.fire('fallback', error)
        this.update()
      }
    }

    /**
     * Renders the appropriate slot based on the current state
     */
    render(props: Props) {
      if (this.state === 'pending') {
        if (props.pending) {
          return typeof props.pending === 'function' ? props.pending() : props.pending
        }
        return <slot name="pending" />
      } else if (this.state === 'resolve') {
        if (props.customRender) {
          return props.customRender(this.results || [])
        }
        return <slot />
      } else {
        if (props.fallback) {
          return typeof props.fallback === 'function' ? props.fallback(this.error, this.results || []) : props.fallback
        }
        return <slot name="fallback" />
      }
    }
  },
)
