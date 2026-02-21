import './ProgressBar.scss'

const STEPS = ['Category', 'Item', 'Configure', 'Review']

export function ProgressBar(currentIndex: number): HTMLElement {
  const el = document.createElement('nav')
  el.className = 'progress-bar'
  el.setAttribute('aria-label', 'Configurator progress')

  STEPS.forEach((label, i) => {
    const step = document.createElement('span')
    step.className = `progress-bar__step ${i <= currentIndex ? 'progress-bar__step--active' : ''}`
    step.textContent = label
    step.setAttribute('aria-current', i === currentIndex ? 'step' : 'false')
    el.appendChild(step)
  })

  return el
}

export function stepIndex(step: string): number {
  const map: Record<string, number> = {
    'category-select': 0,
    'item-select': 1,
    'modifier-config': 2,
    'review': 3,
  }
  return map[step] ?? 0
}
