// Template elements for building the DOM tree
export const createBlankSpan = (): HTMLSpanElement => document.createElement('span')

const createTemplate = (className: string, content?: string): HTMLSpanElement => {
  const span = createBlankSpan()
  span.className = className
  if (content) span.textContent = content
  return span
}

export const templates = {
  t_entry: createTemplate('e'),
  t_exp: createTemplate('e exp'),
  t_key: createTemplate('k'),
  t_string: createTemplate('s'),
  t_number: createTemplate('n'),
  t_null: createTemplate('nl', 'null'),
  t_true: createTemplate('bl', 'true'),
  t_false: createTemplate('bl', 'false'),
  t_ellipsis: createTemplate('ell', '…'),
  t_blockInner: createTemplate('blockInner'),
  t_colonAndSpace: createTemplate('', ': '),
  t_commaText: createTemplate('', ','),
  t_dblqText: createTemplate('q', '"'),
  t_oBrace: createTemplate('b', '{'),
  t_cBrace: createTemplate('b', '}'),
  t_oBracket: createTemplate('b', '['),
  t_cBracket: createTemplate('b', ']'),
}
