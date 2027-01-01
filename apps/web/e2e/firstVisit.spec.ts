import { expect, type Page, test } from '@playwright/test';

import { readEmailCode } from './readEmailCode';

// Critical flow 1 (testing.md §4)
test('a new learner goes from the welcome page to the explore map', async ({ page }) => {
  await test.step('sign up with an email', () => signUp(page, `e2e-${Date.now().toString()}@example.com`));
  await test.step('answer the questions', () => answerQuestions(page));

  await test.step('explore the map', async () => {
    await page.getByRole('button', { name: 'Ir al mapa' }).click();
    await expect(page).toHaveURL('/map');
    await expect(page.getByText('Temporada A2')).toBeVisible();

    const worlds = page.getByRole('list', { name: 'Mundos de la temporada' }).getByRole('link');

    await expect(worlds).toHaveCount(10);
    // First Day opens the season; the goals and contexts of this learner order the rest
    await expect(worlds.nth(0)).toHaveText('First Day. Bloqueado');
    await expect(worlds.nth(1)).toHaveText('Job Interview. Bloqueado');

    await worlds.nth(1).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Job Interview' })).toBeVisible();
    await expect(page.getByText('Haz tu prueba de nivel para abrir estos pasos.')).toBeVisible();
  });
});

async function signUp(page: Page, email: string): Promise<void> {
  const password = `una-clave-${email}`;

  await page.goto('/');
  await page.getByRole('link', { name: 'Crear cuenta con correo' }).first().click();
  await page.getByLabel('Correo').fill(email);
  await page.getByLabel('Contraseña', { exact: true }).fill(password);
  await page.getByLabel('Confirma la contraseña').fill(password);
  await page.getByRole('checkbox', { name: /términos y condiciones/ }).check();
  await page.getByRole('checkbox', { name: /tratamiento de datos/ }).check();
  await page.getByRole('checkbox', { name: /mayor de 18/ }).check();
  await page.getByRole('button', { name: 'Crear cuenta' }).click();

  await expect(page.getByRole('heading', { name: 'Revisa tu correo' })).toBeVisible();
  await page.getByLabel('Código de 6 dígitos').fill(await readEmailCode(email));
  await page.getByRole('button', { name: 'Verificar' }).click();
  await expect(page).toHaveURL('/onboarding');
}

async function answerQuestions(page: Page): Promise<void> {
  const choose = (option: string) => page.locator('label').filter({ hasText: option }).click();
  const answer = async (question: string, fill: () => Promise<unknown>): Promise<void> => {
    await expect(page.getByRole('heading', { name: question })).toBeVisible();
    await fill();
    await page.getByRole('button', { name: 'Continuar' }).click();
  };
  const skip = async (question: string): Promise<void> => {
    await expect(page.getByRole('heading', { name: question })).toBeVisible();
    await page.getByRole('button', { name: 'Saltar' }).click();
  };

  await answer('¿Cómo quieres que te llamemos?', () => page.getByLabel('Nombre').fill('Cami'));
  await answer('¿Cuál es tu fecha de nacimiento?', async () => {
    await page.getByLabel('Día').selectOption('14');
    await page.getByLabel('Mes').selectOption('marzo');
    await page.getByLabel('Año').selectOption('1996');
  });
  await answer('¿Desde qué país nos escribes?', () => choose('Colombia'));
  await answer('¿Cuál es tu rol?', () => choose('Frontend'));
  await answer('¿Cuánta experiencia tienes?', () => choose('Semi-senior'));
  await skip('¿Con qué trabajas?');
  await answer('¿Para qué quieres mejorar tu inglés?', () => choose('Pasar entrevistas'));
  await answer('¿Dónde usas o usarás el inglés?', () => choose('Entrevistas'));
  await answer('¿Qué te cuesta más?', () => choose('Hablar sin bloquearme'));
  await answer('¿Cómo te sientes cuando hablas en inglés?', () => choose('Bien, con algunos errores'));
  await answer('¿Cómo crees que te va en cada habilidad?', async () => {
    for (const skill of ['Escuchar', 'Hablar', 'Leer', 'Escribir']) {
      await page.getByRole('group', { name: skill }).locator('label').nth(1).click();
    }
  });
  await skip('¿Tienes una fecha importante?');
  await answer('¿Cuánto tiempo al día y a qué hora te recordamos?', async () => {
    await page.getByRole('group', { name: 'Minutos al día' }).locator('label').nth(1).click();
    await page.getByLabel('Hora del recordatorio').fill('19:30');
  });
  await skip('Cuéntanos un poco de ti');
  await answer('Crea tu personaje', () => Promise.resolve());
  await expect(page.getByRole('heading', { name: '¡Listo, Cami!' })).toBeVisible();
}
