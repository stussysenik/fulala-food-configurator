import './Card.scss'

export function Card(
  content: HTMLElement | string,
  onClick?: () => void,
): HTMLElement {
  const el = document.createElement('button')
  el.className = 'card'
  el.type = 'button'
  if (typeof content === 'string') {
    el.textContent = content
  } else {
    el.appendChild(content)
  }
  if (onClick) {
    el.addEventListener('click', onClick)
  }
  return el
}
