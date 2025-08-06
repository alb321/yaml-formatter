// YAML value types
export type YamlValue = 
  | string 
  | number 
  | boolean 
  | null 
  | YamlObject 
  | YamlArray

export interface YamlObject {
  [key: string]: YamlValue
}

export interface YamlArray extends Array<YamlValue> {}

// Extension types
export interface FormatterResult {
  formatted: boolean
  note: string
  rawLength: number | null
}
