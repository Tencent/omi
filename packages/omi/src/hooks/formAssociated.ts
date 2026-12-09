/**
 *
 * 为组件添加表单关联功能
 *
 * 即当表单元素内部包含组件时，组件可以与表单元素进行交互
 *
 *
 *
 *
 *
 */

import { FormAssociatedComponent } from '../component'

const formDataListeners = new WeakMap<FormAssociatedComponent, (event: FormDataEvent) => void>()

export default {
  define: (cls: typeof FormAssociatedComponent) => {
    cls.prototype.formAssociatedCallback = function (form) {
      if (this._form === form) return
      let listener = formDataListeners.get(this)
      if (!listener) {
        listener = (event) => this.handleFormData(event)
        formDataListeners.set(this, listener)
      }
      this._form?.removeEventListener('formdata', listener)
      this._form = form
      form?.addEventListener('formdata', listener)
    }
    // cls.prototype.formDisabledCallback = function() {
    // 	//  禁用 input 元素
    // }
    // cls.prototype.formResetCallback = function() {
    // 	this._internals?.setFormValue('')
    // }
    // cls.prototype.formStateRestoreCallback = function(state:any, mode:any) {
    // 	//  根据 state 和 mode 恢复表单元素状态
    // }
  },
  initial: (self: FormAssociatedComponent) => {
    // 返回表单元素的值，格式为 [name, value]
    if (!self.getFieldValue) {
      self.getFieldValue = function () {
        const values: Record<string, any> = {}
        self._inputs = self.shadowRoot?.querySelectorAll(
          'input',
        ) as unknown as HTMLInputElement[]
        self._inputs.forEach((input) => {
          if (!input.name || input.matches(':disabled')) return
          if ((input.type === 'checkbox' || input.type === 'radio') && !input.checked)
            return
          values[input.name] = input.value
        })
        return values
      }
    }
    if (!self.resetFieldValue) {
      self.resetFieldValue = function () {
        self._inputs = self.shadowRoot?.querySelectorAll(
          'input',
        ) as unknown as HTMLInputElement[]
        self._inputs.forEach((input) => {
          input.value = ''
        })
      }
    }
    if (!self.handleFormData) {
      self.handleFormData = function ({ formData }) {
        if (formData) {
          const values = self.getFieldValue()
          Object.entries(values).forEach(([name, value]) => {
            formData.append(name, value)
          })
        }
      }
    }
    self._internals = self.attachInternals()
  },
  connected: (self: FormAssociatedComponent) => {},
}
