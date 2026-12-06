import { chromium } from "../.qa/node_modules/playwright/index.mjs";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";

mkdirSync(".qa/screenshots", { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : {}),
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("response", (response) => {
  if (response.status() >= 400)
    errors.push(`${response.status()} ${response.url()}`);
});
const base = new URL(process.env.TEST_URL || "http://127.0.0.1:5173/");
const go = async (path) => {
  await page.goto(new URL(path, base).href);
  await page.waitForTimeout(150);
};
const clickText = (text, exact = true) =>
  page.getByRole("button", { name: text, exact }).click();
const results = [];
const check = (name) => {
  results.push(name);
  console.log(`PASS ${name}`);
};
try {
  await go("");
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator("h1").count(), 1);
  assert.equal(
    await page.locator(".hero-image").evaluate((img) => img.naturalWidth),
    2400,
  );
  assert.ok(await page.evaluate(() => document.fonts.check("600 36px Inter")));
  await page.screenshot({
    path: ".qa/screenshots/home-desktop.png",
    fullPage: true,
  });
  check("Главная, исходные изображения и локальные шрифты");

  const nav = page.getByRole("navigation", { name: "Основная навигация" });
  await nav.getByRole("link", { name: "О нас", exact: true }).click();
  await page.waitForURL(new URL("about", base).href);
  await nav.getByRole("link", { name: "Лекторы", exact: true }).click();
  await page.waitForURL(new URL("lecturers", base).href);
  await page.locator(".teacher-card h3 a").first().click();
  await page.waitForURL(new URL("lecturers/teacher-1", base).href);
  await page.getByRole("button", { name: "Назад к списку" }).click();
  await page.waitForURL(new URL("lecturers", base).href);
  await page.goBack();
  await page.waitForURL(new URL("lecturers/teacher-1", base).href);
  await page.reload();
  await page.getByRole("heading", { name: "Петров Дмитрий Сергеевич", exact: true }).waitFor();
  await go("#/lecturers/teacher-1");
  await page.waitForURL(new URL("lecturers/teacher-1", base).href);
  await go("lecturers/unknown");
  await page.getByRole("heading", { name: "Страница не найдена" }).waitFor();
  check("React Router: меню, карточка, возврат, история, прямые и старые ссылки, неизвестный ID");

  await go("lecturers");
  assert.equal(await page.locator(".teacher-card").count(), 10);
  await page.getByLabel("Поиск", { exact: true }).fill("CRISPR");
  assert.equal(await page.locator(".teacher-card").count(), 1);
  assert.match(await page.locator(".teacher-card").innerText(), /Соколов/);
  await page.getByLabel("Поиск", { exact: true }).fill("zzzzz");
  await page.getByRole("heading", { name: "Ничего не найдено" }).waitFor();
  await page
    .getByRole("button", { name: "Сбросить фильтры", exact: true })
    .last()
    .click();
  await page.getByLabel("Направление", { exact: true }).selectOption("Дизайн");
  assert.equal(await page.locator(".teacher-card").count(), 1);
  await page.getByLabel("Направление", { exact: true }).selectOption("");
  await page.getByLabel("Сортировка", { exact: true }).selectOption("price");
  assert.match(
    await page.locator(".teacher-card").first().innerText(),
    /Николаев/,
  );
  check(
    "Каталог: поиск по программе, направление, сортировка и пустое состояние",
  );

  await page
    .getByRole("button", {
      name: "Добавить в избранное: Николаев Игорь Петрович",
      exact: true,
    })
    .click();
  await page.getByLabel("Только избранные").check();
  assert.equal(await page.locator(".teacher-card").count(), 1);
  await page.reload();
  await page.getByLabel("Только избранные").check();
  assert.equal(await page.locator(".teacher-card").count(), 1);
  check("Избранное сохраняется после перезагрузки");

  await go("lecturers/teacher-9");
  await page.screenshot({
    path: ".qa/screenshots/teacher-desktop.png",
    fullPage: true,
  });
  assert.equal(await page.locator(".program").count(), 3);
  await page.locator(".program summary").first().click();
  assert.equal(
    await page.locator(".program").first().locator(".topic-list li").count(),
    10,
  );
  const coursesTab = page.getByRole("tab", { name: "Курсы" });
  const tariffsTab = page.getByRole("tab", { name: "Тарифы" });
  const contactsTab = page.getByRole("tab", { name: "Контакты" });
  const activeTab = () => page.getByRole("tab", { selected: true }).textContent();
  await coursesTab.focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await activeTab(), "Тарифы");
  assert.ok(await tariffsTab.evaluate((tab) => tab === document.activeElement));
  assert.equal(await page.getByRole("tabpanel", { name: "Тарифы" }).isVisible(), true);
  await page.keyboard.press("End");
  assert.equal(await activeTab(), "Контакты");
  assert.ok(await contactsTab.evaluate((tab) => tab === document.activeElement));
  await page.keyboard.press("ArrowRight");
  assert.equal(await activeTab(), "Курсы");
  assert.equal(await page.locator(".program[open]").count(), 1);
  await page.keyboard.press("ArrowLeft");
  assert.equal(await activeTab(), "Контакты");
  await page.keyboard.press("Home");
  assert.equal(await activeTab(), "Курсы");
  await page.keyboard.press("Tab");
  assert.equal(await page.locator(":focus").getAttribute("role"), "tabpanel");
  check("Навигация по вкладкам с клавиатуры и сохранение раскрытой программы");

  await go("courses");
  assert.equal(await page.locator(".course-card").count(), 30);
  await go("courses/course-1-1");
  assert.equal(await page.locator(".syllabus li").count(), 10);
  check("Профиль, 30 дисциплин, полные программы и тарифы");

  await page.locator(".tariff-card").nth(1).getByRole("button").click();
  await page.getByRole("dialog").waitFor();
  assert.equal(
    await page.getByLabel("Тариф", { exact: true }).inputValue(),
    "1",
  );
  assert.equal(
    await page.getByLabel("Дисциплина", { exact: true }).inputValue(),
    "course-1-1",
  );
  await clickText("Сохранить запись");
  assert.equal(
    await page.evaluate(
      () =>
        JSON.parse(
          localStorage.getItem("learning-platform:requests:v1") || "[]",
        ).length,
    ),
    0,
  );
  await page.getByLabel("Для организации", { exact: true }).check();
  await page
    .getByLabel("Название организации", { exact: true })
    .fill("Учебная команда");
  await page.getByLabel("Ваше имя", { exact: true }).fill("Анна Тестовая");
  await page.getByLabel("Email", { exact: true }).fill("anna@example.ru");
  await page.getByLabel("Телефон", { exact: true }).fill("+7 999 123-45-67");
  await page.getByLabel("Желаемая дата", { exact: true }).fill("2027-12-01");
  await page.getByLabel("Формат", { exact: true }).selectOption("online");
  await page.getByLabel(/Согласен сохранить/).check();
  await clickText("Сохранить запись");
  await page
    .getByRole("heading", { name: "Запись сохранена", exact: true })
    .waitFor();
  await page
    .getByRole("link", { name: "Перейти к моим записям", exact: true })
    .click();
  assert.equal(await page.locator(".request-card").count(), 1);
  await page.reload();
  assert.equal(await page.locator(".request-card").count(), 1);
  await clickText("Удалить запись");
  await clickText("Удалить");
  assert.equal(await page.locator(".request-card").count(), 0);
  check(
    "Запись: валидация, организация, выбор тарифа, сохранение, перезагрузка, удаление",
  );

  await go("lecturers/teacher-1");
  await clickText("Записаться на занятие");
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("dialog").count(), 0);
  assert.equal(
    await page.evaluate(() => document.activeElement.textContent),
    "Записаться на занятие",
  );
  await go("missing");
  await page.getByRole("heading", { name: "Страница не найдена" }).waitFor();
  check("Закрытие диалога по Escape, возврат фокуса и неизвестный маршрут");

  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "",
      "lecturers",
      "courses",
      "lecturers/teacher-9",
      "courses/course-1-1",
      "about",
      "partners",
      "requests",
    ]) {
      await go(path);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `Горизонтальное переполнение ${width} ${path}`,
      );
    }
  }
  await page.setViewportSize({ width: 360, height: 800 });
  await go("");
  await page.screenshot({
    path: ".qa/screenshots/home-mobile.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Меню навигации" }).click();
  await page
    .locator("#main-nav")
    .getByRole("link", { name: "Лекторы", exact: true })
    .click();
  await page
    .locator(".teacher-card")
    .first()
    .getByRole("button", { name: "Записаться", exact: true })
    .click();
  assert.ok(
    await page
      .getByRole("dialog")
      .evaluate((dialog) => dialog.scrollWidth <= dialog.clientWidth),
  );
  await page.screenshot({
    path: ".qa/screenshots/booking-mobile.png",
    fullPage: true,
  });
  await page.keyboard.press("Escape");
  check(
    "Все страницы при 360, 768, 1280 px; мобильное меню и форма без переполнения",
  );

  await page.evaluate(() => {
    localStorage.setItem("learning-platform:requests:v1", "{broken");
    localStorage.setItem("learning-platform:favorites:v1", "{}");
  });
  await page.reload();
  assert.equal(await page.locator(".teacher-card").count(), 10);
  check("Восстановление после повреждённого локального хранилища");
  assert.deepEqual(errors, []);
  check("Нет ошибок JavaScript и HTTP");
  writeFileSync(
    ".qa/results.json",
    JSON.stringify({ passed: results, errors }, null, 2),
  );
} finally {
  await browser.close();
}
