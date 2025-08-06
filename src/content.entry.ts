import './lib/beforeAll'
// @ts-ignore
import css from './style.css'
// @ts-ignore
import darkThemeCss from './styleDark.css'
import { buildDom } from './lib/buildDom'
import { YamlValue } from './lib/types'
import { assert } from './lib/assert'
import * as yaml from 'js-yaml'

const PERFORMANCE_DEBUGGING = false

const cssPromise = new Promise<string>((resolve) => {
  chrome.storage.local.get('themeOverride', (result: { [key: string]: any }) => {
    switch (result['themeOverride']) {
      case 'force_light':
        resolve(css)
        break
      case 'force_dark':
        resolve(css + '\n\n' + darkThemeCss)
        break
      case 'system':
      default:
        resolve(
          css +
          '\n\n@media (prefers-color-scheme: dark) {\n' +
          darkThemeCss +
          '\n}'
        )
    }
  })
})

const resultPromise = (async () => {
  const originalPreElement = (() => {
    const bodyChildren = document.body.children
    const length = bodyChildren.length
    for (let i = 0; i < length; i++) {
      const child = bodyChildren[i]
      if (child.tagName === 'PRE') return child as HTMLPreElement
    }
    return null
  })()

  if (originalPreElement === null) {
    return { formatted: false, note: 'No body>pre found', rawLength: null }
  }

  const rawPreContent = originalPreElement.textContent
  if (!rawPreContent) {
    return { formatted: false, note: 'No content in body>pre', rawLength: 0 }
  }

  const rawLength = rawPreContent.length

  if (rawLength > 3000000) {
    return { formatted: false, note: 'Too long', rawLength }
  }

  // Simple YAML detection - check for common YAML patterns
  if (!/^\s*[\-\w]|^\s*\w+\s*:/.test(rawPreContent)) {
    return {
      formatted: false,
      note: 'Does not look like YAML',
      rawLength,
    }
  }

  // Detach the pre element
  originalPreElement.remove()

  // Add containers
  const parsedYamlContainer = document.createElement('div')
  parsedYamlContainer.id = 'yamlFormatterParsed'
  document.body.appendChild(parsedYamlContainer)

  const rawYamlContainer = document.createElement('div')
  rawYamlContainer.hidden = true
  rawYamlContainer.id = 'yamlFormatterRaw'
  rawYamlContainer.append(originalPreElement)
  document.body.appendChild(rawYamlContainer)

  // Try to parse as YAML
  let parsedYamlValue: YamlValue
  try {
    parsedYamlValue = yaml.load(rawPreContent) as YamlValue
  } catch (e) {
    // Undo UI changes and return
    parsedYamlContainer.remove()
    rawYamlContainer.remove()
    document.body.prepend(originalPreElement)
    return { formatted: false, note: 'Does not parse as YAML', rawLength }
  }

  if (typeof parsedYamlValue !== 'object' || parsedYamlValue === null) {
    return {
      formatted: false,
      note: 'YAML content is not an object or array',
      rawLength,
    }
  }

  // Insert CSS
  const jfStyleEl = document.createElement('style')
  jfStyleEl.id = 'jfStyleEl'
  jfStyleEl.insertAdjacentHTML('beforeend', await cssPromise)
  document.head.appendChild(jfStyleEl)

  // Create toggle buttons
  const optionBar = document.createElement('div')
  optionBar.id = 'optionBar'

  const buttonPlain = document.createElement('button')
  const buttonPlainSpan = document.createElement('span')
  const buttonFormatted = document.createElement('button')
  const buttonFormattedSpan = document.createElement('span')
  const buttonItemCount = document.createElement('button')
  const buttonItemCountSpan = document.createElement('span')

  buttonPlain.appendChild(buttonPlainSpan)
  buttonFormatted.appendChild(buttonFormattedSpan)
  buttonItemCount.appendChild(buttonItemCountSpan)

  buttonPlain.id = 'buttonPlain'
  buttonPlainSpan.innerText = 'Raw'
  buttonFormatted.id = 'buttonFormatted'
  buttonFormattedSpan.innerText = 'Parsed'
  buttonItemCount.id = 'buttonItemCount'
  buttonItemCountSpan.innerText = '# Count'
  buttonFormatted.classList.add('selected')
  // buttonItemCount starts unselected (disabled by default)

  // Handle toggle button events
  let plainOn = false
  let itemCountOn = false // Default to disabled
  buttonPlain.addEventListener('mousedown', () => {
    if (!plainOn) {
      plainOn = true
      rawYamlContainer.hidden = false
      parsedYamlContainer.hidden = true
      buttonFormatted.classList.remove('selected')
      buttonPlain.classList.add('selected')
    }
  }, false)

  buttonFormatted.addEventListener('mousedown', () => {
    if (plainOn) {
      plainOn = false
      rawYamlContainer.hidden = true
      parsedYamlContainer.hidden = false
      buttonFormatted.classList.add('selected')
      buttonPlain.classList.remove('selected')
    }
  }, false)

  buttonItemCount.addEventListener('mousedown', () => {
    itemCountOn = !itemCountOn
    if (itemCountOn) {
      buttonItemCount.classList.add('selected')
      parsedYamlContainer.classList.remove('hide-item-count')
    } else {
      buttonItemCount.classList.remove('selected')
      parsedYamlContainer.classList.add('hide-item-count')
    }
  }, false)

  optionBar.appendChild(buttonPlain)
  optionBar.appendChild(buttonFormatted)
  optionBar.appendChild(buttonItemCount)
  document.body.prepend(optionBar)

  // Attach document-wide listener for expand/collapse
  document.addEventListener('mousedown', generalClick)

  // Do formatting and finalize DOM
  const rootEntry = buildDom(parsedYamlValue, false)
  await Promise.resolve()
  parsedYamlContainer.append(rootEntry)
  
  // Set initial item count visibility (disabled by default)
  parsedYamlContainer.classList.add('hide-item-count')

  return { formatted: true, note: 'done', rawLength }

  function collapse(elements: HTMLElement[] | HTMLCollection) {
    for (let i = elements.length - 1; i >= 0; i--) {
      const el = elements[i]
      el.classList.add('collapsed')
    }
  }

  function expand(elements: HTMLElement[] | HTMLCollection) {
    for (let i = elements.length - 1; i >= 0; i--) {
      elements[i].classList.remove('collapsed')
    }
  }

  function generalClick(ev: MouseEvent) {
    const elem = ev.target
    if (!(elem instanceof HTMLElement)) return

    if (elem.classList.contains('e')) {
      ev.preventDefault()
      const parent = elem.parentNode
      assert(parent instanceof HTMLElement)

      if (parent.classList.contains('collapsed')) {
        if (ev.metaKey || ev.ctrlKey) {
          const gp = parent.parentNode
          assert(gp instanceof HTMLElement)
          expand(gp.children)
        } else {
          expand([parent])
        }
      } else {
        if (ev.metaKey || ev.ctrlKey) {
          const gp = parent.parentNode
          assert(gp instanceof HTMLElement)
          collapse(gp.children)
        } else {
          collapse([parent])
        }
      }
    }
  }
})()

if (PERFORMANCE_DEBUGGING) {
  resultPromise.then((result) => {
    // @ts-ignore
    const startTime = window.__yamlFormatterStartTime as number
    const endTime = performance.now()
    const duration = endTime - startTime
    console.log('YAML Formatter', result)
    console.log('Duration:', Math.round(duration * 10) / 10, 'ms')
  })
}
