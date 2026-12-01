import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { open, screens } from './pages.ts'

// Nível AA, que inclui o A, em todas as versões até a WCAG 2.2.
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const viewports = {
  desktop: { width: 1280, height: 900 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 360, height: 800 },
}

for (const screen of screens) {
  for (const state of screen.states) {
    for (const [device, viewport] of Object.entries(viewports)) {
      test(`axe: ${screen.name}, ${state}, ${device}`, async ({ page }, info) => {
        await page.setViewportSize(viewport)
        await open(page, screen, state)

        const results = await new AxeBuilder({ page })
          .withTags(WCAG_TAGS)
          .analyze()

        await info.attach('axe.json', {
          body: JSON.stringify(results, null, 2),
          contentType: 'application/json',
        })

        // Itens que o axe não consegue decidir sozinho: pedem revisão manual.
        for (const item of results.incomplete) {
          info.annotations.push({
            type: 'revisar manualmente',
            description: `${item.id}: ${item.help} (${item.nodes.length})`,
          })
        }

        const violations = results.violations.map((violation) => ({
          rule: violation.id,
          impact: violation.impact,
          help: violation.help,
          elements: violation.nodes.map((node) => ({
            target: node.target.join(' '),
            reason: node.failureSummary,
          })),
        }))

        expect(violations).toEqual([])
      })
    }
  }
}
