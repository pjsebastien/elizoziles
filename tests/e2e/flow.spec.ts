import { test, expect } from "@playwright/test";

const EMAIL = "e2e-test@example.com";
const ADMIN_PASSWORD = "elizoziles974";

test("Réservation depuis le site puis acceptation en back-office", async ({ page }) => {
  // 1. Page de réservation pré-remplie (chambre + dates lointaines pour éviter les conflits)
  await page.goto("/reservation?room=chambre-double&checkIn=2027-03-10&checkOut=2027-03-13");

  // 2. Le bandeau de disponibilité passe à "Disponible"
  await expect(page.getByText(/Disponible/).first()).toBeVisible();

  // 3. Coordonnées
  await page.fill('input[name="firstName"]', "E2ETest");
  await page.fill('input[name="lastName"]', "Playwright");
  await page.fill('input[name="email"]', EMAIL);
  await page.fill('input[name="phone"]', "0692000000");
  await page.check('input[name="consent"]');

  // 4. Envoi
  await page.getByRole("button", { name: /Envoyer ma demande/ }).click();

  // 5. Écran de confirmation
  await expect(page.getByText(/Votre demande est envoyée/)).toBeVisible();

  // 6. Back-office : connexion
  await page.goto("/admin/connexion");
  await page.fill('input[name="password"]', ADMIN_PASSWORD);
  await page.getByRole("button", { name: /Se connecter/ }).click();
  await expect(page).toHaveURL(/\/admin$/);

  // 7. La demande apparaît, en attente
  const card = page.locator("div.rounded-2xl", { hasText: "E2ETest Playwright" }).first();
  await expect(card).toBeVisible();
  await expect(card.getByText("En attente")).toBeVisible();

  // 8. Accepter -> la section "confirmées à venir" apparaît
  await card.getByRole("button", { name: /Accepter/ }).click();
  await expect(page.getByText(/Réservations confirmées à venir/)).toBeVisible();
});

test("Formulaire de contact", async ({ page }) => {
  await page.goto("/contact");
  await page.fill('input[name="name"]', "E2E Contact");
  await page.fill('input[name="email"]', EMAIL);
  await page.fill('textarea[name="message"]', "Ceci est un message de test automatisé.");
  await page.getByRole("button", { name: /Envoyer le message/ }).click();
  await expect(page.getByText(/Message envoyé/)).toBeVisible();
});
