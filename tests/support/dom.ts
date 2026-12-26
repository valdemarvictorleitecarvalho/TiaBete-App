/** For icon-only buttons, which have no accessible name to query by. */
export function bySelector<T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T {
  const element = root.querySelector<T>(selector)
  if (!element) throw new Error(`No element matches ${selector}`)
  return element
}
