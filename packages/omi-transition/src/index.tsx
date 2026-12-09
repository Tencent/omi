import { registerDirective, Component } from 'omi'

type DomType = HTMLElement | Component;

interface TransitionOptions {
  name: string;
  delay?: number;
  beforeEnter?: (dom: DomType) => void;
  enter?: (dom: DomType)  => void;
  afterEnter?: (dom: DomType) => void;
  beforeLeave?: (dom: DomType) => void;
  leave?: (dom: DomType) => void;
  afterLeave?: (dom: DomType) => void;
}


registerDirective('transition', (dom: DomType, options: TransitionOptions) => {
  // 限制只注册一次transition事件
  if(dom["__updateClasses"]) return;
  dom["__updateClasses"] = debounce(updateClasses, 0);
  
  const { name, delay = 0 } = options
  const displayState = { firstRender: true, previousDisplay: dom.style.display }
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'attributes' && mutation.attributeName === 'show') {
        const show = getShowAttribute(dom)
        dom["__updateClasses"](dom, name, show, delay, options, displayState);
      }
    })
  })

  observer.observe(dom, { attributes: true })

  const onTransitionEnd = debounce(() => {
    const show = getShowAttribute(dom)
    if (show) {
      options.afterEnter?.(dom)
    } else {
      options.afterLeave?.(dom)
      dom.style.display = 'none' // 添加这行代码
    }
    dom.classList.remove(`${name}-enter-active`)
    dom.classList.remove(`${name}-leave-active`)
  }, 0)

  // 移除旧的事件监听器
  if (dom['__onTransitionEnd']) {
    dom.removeEventListener('transitionend', dom['__onTransitionEnd'])
    dom.removeEventListener('animationend', dom['__onTransitionEnd'])
  }

  // 添加新的事件监听器
  dom.addEventListener('transitionend', onTransitionEnd)
  dom.addEventListener('animationend', onTransitionEnd)

  // 将 onTransitionEnd 函数存储在元素上
  dom['__onTransitionEnd'] = onTransitionEnd

  const show = getShowAttribute(dom);
  dom["__updateClasses"](dom, name, show, delay, options, displayState);
});

function getShowAttribute(dom: HTMLElement | Component<{ show: boolean }>): boolean {
  return dom.getAttribute('show') === 'true' ||
    dom.getAttribute('show') === '1' ||
    dom.props?.show
}

function updateClasses(dom: HTMLElement, name: string, show: boolean, delay: number, options: TransitionOptions, displayState: { firstRender: boolean; previousDisplay: string }) {
  if (show) {
    displayState.firstRender = false;
    dom.style.display = displayState.previousDisplay === 'none' ? '' : displayState.previousDisplay
    options.beforeEnter?.(dom)
    dom.classList.remove(`${name}-leave-to`)
    dom.classList.remove(`${name}-leave-active`)
    dom.classList.add(`${name}-enter-from`)
    requestAnimationFrame(() => {
      setTimeout(() => {
        options.enter?.(dom)
        dom.classList.remove(`${name}-enter-from`)
        dom.classList.add(`${name}-enter-to`)
        dom.classList.add(`${name}-enter-active`)
      }, 1 + delay)
    })
  } else {
    if (dom.style.display !== 'none') {
      displayState.previousDisplay = dom.style.display; // 记录display的值
    }
    options.beforeLeave?.(dom)
    if (displayState.firstRender) { // 如果是第一次渲染
      dom.style.display = 'none'; // 直接隐藏元素
      displayState.firstRender = false;
    } else {
      dom.classList.remove(`${name}-enter-to`)
      dom.classList.remove(`${name}-enter-active`)
      dom.classList.add(`${name}-leave-from`)
      requestAnimationFrame(() => {
        setTimeout(() => {
          options.leave?.(dom)
          dom.classList.remove(`${name}-leave-from`)
          dom.classList.add(`${name}-leave-to`)
          dom.classList.add(`${name}-leave-active`)
        }, 1 + delay)
      })
    }

  }
}

function debounce(func: (...args: any[]) => void, wait: number) {
  let timeout: NodeJS.Timeout | null
  return function (...args: any[]) {
    if (timeout) {
      clearTimeout(timeout)
    }
    timeout = setTimeout(() => {
      func.apply(this, args)
    }, wait)
  }
}
