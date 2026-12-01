import type { Page } from '@playwright/test'

// Controles com contorno ou fundo próprio abaixo de 3:1 contra o que os cerca.
// Só entende cores `rgb()`/`rgba()` opacas; outro formato interrompe o teste.
export function measureControlContrast(page: Page) {
  return page.evaluate(() => {
    function parse(color: string) {
      const match = color.match(/^rgba?\(([^)]+)\)$/)
      if (!match) throw new Error(`Cor não suportada: ${color}`)
      const [r, g, b, a = 1] = match[1].split(',').map(Number)
      return { rgb: [r, g, b], alpha: a }
    }

    function luminance(rgb: number[]) {
      const [r, g, b] = rgb.map((value) => {
        const c = value / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }

    function ratio(a: number[], b: number[]) {
      const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
      return (light + 0.05) / (dark + 0.05)
    }

    function backgroundBehind(element: Element) {
      let parent = element.parentElement
      while (parent) {
        const { rgb, alpha } = parse(getComputedStyle(parent).backgroundColor)
        if (alpha === 1) return rgb
        parent = parent.parentElement
      }
      return [255, 255, 255]
    }

    // O seletor `file` fica oculto: o que se vê é o rótulo, que tem borda.
    const controls = document.querySelectorAll<
      HTMLInputElement | HTMLTextAreaElement
    >('input:not([type=file]):not([type=hidden]), textarea')

    return Array.from(controls).map((input) => {
      const style = getComputedStyle(input)
      const around = backgroundBehind(input)
      const candidates = [1]

      const fill = parse(style.backgroundColor)
      if (fill.alpha === 1) candidates.push(ratio(fill.rgb, around))

      if (parseFloat(style.borderTopWidth) > 0) {
        const border = parse(style.borderTopColor)
        if (border.alpha === 1) candidates.push(ratio(border.rgb, around))
      }

      return { control: input.name, ratio: Math.max(...candidates) }
    })
  })
}

// Dados do indicador de foco do elemento ativo.
export function readFocusIndicator(page: Page) {
  return page.evaluate(() => {
    const active = document.activeElement as HTMLElement
    // Um campo de arquivo oculto mostra o foco no rótulo que o representa.
    const hidden =
      active.getBoundingClientRect().width <= 1 &&
      active.getBoundingClientRect().height <= 1
    const label = (active as HTMLInputElement).labels?.[0]
    const element = hidden && label ? label : active
    const style = getComputedStyle(element)

    function toRgb(color: string) {
      const match = color.match(/^rgba?\(([^)]+)\)$/)
      if (!match) throw new Error(`Cor não suportada: ${color}`)
      return match[1].split(',').map(Number)
    }

    function luminance(rgb: number[]) {
      const [r, g, b] = rgb.slice(0, 3).map((value) => {
        const c = value / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }

    let parent = element.parentElement
    let behind = [255, 255, 255]
    while (parent) {
      const [r, g, b, alpha = 1] = toRgb(getComputedStyle(parent).backgroundColor)
      if (alpha === 1) {
        behind = [r, g, b]
        break
      }
      parent = parent.parentElement
    }

    const [light, dark] = [
      luminance(toRgb(style.outlineColor)),
      luminance(behind),
    ].sort((x, y) => y - x)

    return {
      element:
        active.getAttribute('name') ||
        element.textContent?.trim() ||
        element.tagName,
      visible:
        style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0,
      contrast: (light + 0.05) / (dark + 0.05),
    }
  })
}

// Rolagem horizontal, texto cortado ou conteúdo para fora da tela.
export function findLayoutProblems(page: Page) {
  return page.evaluate(() => {
    const problems: string[] = []
    const width = document.documentElement.clientWidth

    if (document.documentElement.scrollWidth > width) {
      problems.push(
        `rolagem horizontal: ${document.documentElement.scrollWidth}px em ${width}px`,
      )
    }

    const selector =
      'h1, h2, p, label, a, button, input, textarea, img[alt]:not([alt=""])'
    for (const element of document.querySelectorAll<HTMLElement>(selector)) {
      const box = element.getBoundingClientRect()
      // Texto só para leitores de tela é recortado de propósito.
      if (box.width <= 1 && box.height <= 1) continue
      const name = `${element.tagName.toLowerCase()} "${(element.textContent || element.getAttribute('name') || element.getAttribute('alt') || '').trim()}"`

      if (box.left < -1 || box.right > width + 1) {
        problems.push(`${name} fora da tela`)
      }

      const { overflowX, overflowY } = getComputedStyle(element)
      const clips = [overflowX, overflowY].some((v) => v === 'hidden' || v === 'clip')
      if (
        element.tagName !== 'INPUT' &&
        clips &&
        (element.scrollWidth > element.clientWidth + 1 ||
          element.scrollHeight > element.clientHeight + 1)
      ) {
        problems.push(`${name} com texto cortado`)
      }
    }

    return problems
  })
}
