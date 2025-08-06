import {
  TYPE_ARRAY,
  TYPE_BOOL,
  TYPE_NULL,
  TYPE_NUMBER,
  TYPE_OBJECT,
  TYPE_STRING,
} from './constants'
import { YamlValue } from './types'

export const getValueType = (value: YamlValue): string => {
  if (value === null) return TYPE_NULL
  if (Array.isArray(value)) return TYPE_ARRAY
  if (typeof value === 'boolean') return TYPE_BOOL
  if (typeof value === 'number') return TYPE_NUMBER
  if (typeof value === 'object') return TYPE_OBJECT
  return TYPE_STRING
}
