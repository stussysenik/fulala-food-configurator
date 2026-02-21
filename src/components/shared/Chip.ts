import './Chip.scss'

export function Chip(
  label: string,
  selected: boolean,
  onToggle?: () => void,
): HTMLElement {
  const el = document.createElement('button')
  el.className = `chip ${selected ? 'chip--selected' : ''}`
  el.type = 'button'
  el.textContent = label
  el.setAttribute('aria-pressed', String(selected))
  if (onToggle) {
    el.addEventListener('click', onToggle)
  }
  return el
}
