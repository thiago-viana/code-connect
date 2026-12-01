import { expect, test, type Page } from '@playwright/test'
import {
  findLayoutProblems,
  measureControlContrast,
  readFocusIndicator,
} from './helpers.ts'
import { open, screens } from './pages.ts'

// Tudo o que recebe foco, e que está visível: no desktop, por exemplo, a busca
// do detalhe fica oculta. O `tabindex="0"` é de regiões com rolagem.
const FOCUSABLE = 'a[href], button, input, textarea, [tabindex="0"]'
const focusable = (page: Page) =>
  page.locator(FOCUSABLE).filter({ visible: true })

// Critérios A e AA que o axe não verifica, ou verifica só em parte.
for (const screen of screens) {
  test.describe(screen.name, () => {
    test('2.4.2 (A) o título da página identifica a tela', async ({ page }) => {
      await open(page, screen)

      await expect(page).toHaveTitle(
        new RegExp(screen.title ?? screen.name, 'i'),
      )
    })

    if (screen.fields.length > 0) {
      test('1.3.5 (AA) os campos declaram sua finalidade', async ({ page }) => {
        await open(page, screen)

        for (const { label, autocomplete } of screen.fields) {
          await expect(page.getByLabel(label, { exact: true })).toHaveAttribute(
            'autocomplete',
            autocomplete,
          )
        }
      })
    }

    test('2.1.1 (A) todo controle é alcançável por teclado', async ({ page }) => {
      await open(page, screen)
      const controls = focusable(page)
      const total = await controls.count()
      const reached = new Set<number>()

      for (let step = 0; step < total; step++) {
        await page.keyboard.press('Tab')
        const index = await controls.evaluateAll((elements) =>
          elements.indexOf(document.activeElement as HTMLElement),
        )
        reached.add(index)
      }

      expect([...reached].sort((a, b) => a - b)).toEqual(
        Array.from({ length: total }, (_, index) => index),
      )
    })

    test('2.4.7 e 1.4.11 (AA) o foco é visível, com contraste de 3:1', async ({
      page,
    }) => {
      await open(page, screen)
      const total = await focusable(page).count()
      const problems = []

      for (let step = 0; step < total; step++) {
        await page.keyboard.press('Tab')
        const focus = await readFocusIndicator(page)
        if (!focus.visible || focus.contrast < 3) problems.push(focus)
      }

      expect(problems).toEqual([])
    })

    for (const state of screen.states) {
      test(`1.4.11 (AA) os campos têm contraste de 3:1, ${state}`, async ({
        page,
      }) => {
        await open(page, screen, state)

        const controls = await measureControlContrast(page)

        expect(controls.filter((control) => control.ratio < 3)).toEqual([])
      })

      test(`1.4.10 (AA) refluxo em 320px, ${state}`, async ({ page }) => {
        // 320px equivale a 1280px com zoom de 400%.
        await page.setViewportSize({ width: 320, height: 800 })
        await open(page, screen, state)

        expect(await findLayoutProblems(page)).toEqual([])
      })

      for (const width of [1280, 768, 360]) {
        test(`1.4.4 (AA) texto em 200% a ${width}px, ${state}`, async ({
          page,
        }) => {
          // Muda a fonte padrão do navegador, como nas preferências do Chrome.
          // Alterar o `html` por CSS não atualizaria as media queries em `rem`.
          const cdp = await page.context().newCDPSession(page)
          await cdp.send('Page.setFontSizes', { fontSizes: { standard: 32 } })
          await page.setViewportSize({ width, height: 900 })
          await open(page, screen, state)
          await expect(page.locator('html')).toHaveCSS('font-size', '32px')

          expect(await findLayoutProblems(page)).toEqual([])
        })
      }

      test(`1.4.12 (AA) espaçamento de texto ajustado, ${state}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: 360, height: 800 })
        await open(page, screen, state)
        // Valores definidos pelo próprio critério.
        await page.addStyleTag({
          content: `
            * {
              line-height: 1.5 !important;
              letter-spacing: 0.12em !important;
              word-spacing: 0.16em !important;
            }
            p { margin-bottom: 2em !important; }
          `,
        })

        expect(await findLayoutProblems(page)).toEqual([])
      })
    }

    if (screen.fields.length > 0) {
      test('3.3.1 (A) os erros são identificados em texto no campo', async ({
        page,
      }) => {
        await open(page, screen, 'com erros de validação')

        for (const { label } of screen.fields) {
          const field = page.getByLabel(label, { exact: true })
          await expect(field).toHaveAttribute('aria-invalid', 'true')
          await expect(field).toHaveAccessibleDescription(/\S/)
        }
        await expect(
          page.getByLabel(screen.fields[0].label, { exact: true }),
        ).toBeFocused()
      })
    }
  })
}

test('2.4.2 (A) o título acompanha a navegação entre as telas', async ({
  page,
}) => {
  await page.goto('/login')
  await page.getByRole('link', { name: 'Crie seu cadastro!' }).click()
  await expect(page).toHaveTitle(/Cadastro/i)

  await page.getByRole('link', { name: 'Faça seu login!' }).click()
  await expect(page).toHaveTitle(/Login/i)
})
