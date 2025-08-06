import {
  TYPE_ARRAY,
  TYPE_BOOL,
  TYPE_NULL,
  TYPE_NUMBER,
  TYPE_OBJECT,
  TYPE_STRING,
} from './constants'
import { assert } from './assert'
import { getValueType } from './getValueType'
import { createBlankSpan, templates } from './templates'
import { YamlValue } from './types'

/**
 * Recursively builds a DOM tree for YAML values
 */
export const buildDom = (
  value: YamlValue,
  keyName: string | false
): HTMLSpanElement => {
  const type = getValueType(value)
  const entry = templates.t_entry.cloneNode(false) as HTMLSpanElement

  let collectionSize = 0
  if (type === TYPE_OBJECT) {
    collectionSize = Object.keys(value as object).length
  } else if (type === TYPE_ARRAY) {
    collectionSize = (value as unknown[]).length
  }

  let nonZeroSize = false
  if (type === TYPE_OBJECT || type === TYPE_ARRAY) {
    const obj = value as object
    for (const objKey in obj) {
      if (obj.hasOwnProperty(objKey)) {
        nonZeroSize = true
        break
      }
    }
    if (nonZeroSize) {
      entry.appendChild(templates.t_exp.cloneNode(false))
    }
  }

  // Add key if present (YAML style)
  if (keyName !== false) {
    entry.classList.add('objProp')
    const keySpan = templates.t_key.cloneNode(false)
    keySpan.textContent = keyName
    entry.appendChild(keySpan)
    entry.appendChild(templates.t_colonAndSpace.cloneNode(true))
  } else {
    entry.classList.add('arrElem')
    // For array items, add dash prefix
    const dashSpan = document.createElement('span')
    dashSpan.textContent = '- '
    dashSpan.className = 'array-dash'
    entry.appendChild(dashSpan)
  }

  // Build value DOM
  let blockInner: HTMLSpanElement
  let childEntry: HTMLSpanElement

  switch (type) {
    case TYPE_STRING: {
      const stringValue = value as string
      const innerStringEl = createBlankSpan()
      
      // Check if it's a URL
      if (
        stringValue.startsWith('https://') ||
        stringValue.startsWith('http://') ||
        stringValue.startsWith('/')
      ) {
        const innerStringA = document.createElement('a')
        innerStringA.href = stringValue
        innerStringA.innerText = stringValue
        innerStringEl.appendChild(innerStringA)
      } else {
        innerStringEl.innerText = stringValue
      }
      
      // Don't add quotes for YAML unless string contains special characters
      const needsQuotes = stringValue.includes(':') || stringValue.includes('#') || 
                         stringValue.includes('[') || stringValue.includes(']') ||
                         stringValue.includes('{') || stringValue.includes('}') ||
                         stringValue.startsWith(' ') || stringValue.endsWith(' ')
      
      const valueElement = templates.t_string.cloneNode(false)
      if (needsQuotes) {
        valueElement.appendChild(templates.t_dblqText.cloneNode(true))
      }
      valueElement.appendChild(innerStringEl)
      if (needsQuotes) {
        valueElement.appendChild(templates.t_dblqText.cloneNode(true))
      }
      entry.appendChild(valueElement)
      break
    }

    case TYPE_NUMBER: {
      const valueElement = templates.t_number.cloneNode(false) as HTMLSpanElement
      valueElement.innerText = String(value)
      entry.appendChild(valueElement)
      break
    }

    case TYPE_OBJECT: {
      const objValue = value as Record<string, YamlValue>
      // Don't add braces for YAML objects

      if (nonZeroSize) {
        entry.appendChild(templates.t_ellipsis.cloneNode(true))
        blockInner = templates.t_blockInner.cloneNode(false) as HTMLSpanElement

        let lastComma
        for (const k in objValue) {
          if (objValue.hasOwnProperty(k)) {
            childEntry = buildDom(objValue[k], k)
            // Don't add commas in YAML
            blockInner.appendChild(childEntry)
          }
        }

        entry.appendChild(blockInner)
      }

      // Don't add closing brace for YAML
      entry.dataset.size = ` # ${collectionSize} ${collectionSize === 1 ? 'item' : 'items'}`
      break
    }

    case TYPE_ARRAY: {
      const arrValue = value as YamlValue[]
      // Don't add brackets for YAML arrays

      if (nonZeroSize) {
        entry.appendChild(templates.t_ellipsis.cloneNode(true))
        blockInner = templates.t_blockInner.cloneNode(false) as HTMLSpanElement

        for (let i = 0, length = arrValue.length; i < length; i++) {
          childEntry = buildDom(arrValue[i], false)
          // Don't add commas in YAML arrays
          blockInner.appendChild(childEntry)
        }
        entry.appendChild(blockInner)
      }

      // Don't add closing bracket for YAML
      entry.dataset.size = ` # ${collectionSize} ${collectionSize === 1 ? 'item' : 'items'}`
      break
    }

    case TYPE_BOOL: {
      if (value) {
        entry.appendChild(templates.t_true.cloneNode(true))
      } else {
        entry.appendChild(templates.t_false.cloneNode(true))
      }
      break
    }

    case TYPE_NULL: {
      entry.appendChild(templates.t_null.cloneNode(true))
      break
    }
  }

  return entry
}
