export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Whether a partial answer can be rendered without showing half-written Markdown: an open code fence,
 * link, bold or HTML tag. A heuristic based on counting markers, not a parser.
 */
export const isSafeMDToChatRender = (text: string): boolean => {
  const backticks = (text.match(/```/g) || []).length
  if (backticks % 2 !== 0) return false

  const tildes = (text.match(/~~~/g) || []).length
  if (tildes % 2 !== 0) return false

  // links
  if (/^[^[\n\r\u2028\u2029]*\[.*\]\((?:[^\s)]*\s*$|\s*\))/m.test(text)) return false

  const boldAsterisks = (text.match(/\*\*/g) || []).length
  if (boldAsterisks % 2 !== 0) return false

  const boldUnderscores = (text.match(/__/g) || []).length
  if (boldUnderscores % 2 !== 0) return false
  
  if (/<[^<>]*(?:<|$)/.test(text)) return false

  return true
}