import test from "node:test";
import assert from "node:assert/strict";
import {
  teachers,
  courses,
  filterTeachers,
  filterCourses,
  parseRoute,
  validateBooking,
  years,
} from "../src/lib/catalog.js";
import { readList, writeList } from "../src/lib/storage.js";

test("все данные задания: 10 преподавателей, 30 дисциплин, 300 тем, 30 тарифов", () => {
  assert.equal(teachers.length, 10);
  assert.equal(courses.length, 30);
  assert.equal(courses.flatMap((course) => course.topics).length, 300);
  assert.equal(new Set(courses.map((course) => course.id)).size, 30);
  for (const teacher of teachers) {
    assert.equal(teacher.courses.length, 3);
    assert.equal(teacher.tariffs.length, 3);
    assert.ok(teacher.education && teacher.degree && teacher.experience);
    assert.ok(teacher.tariffs.every((tariff) => tariff.price > 0));
    assert.ok(teacher.courses.every((course) => course.topics.length === 10));
  }
  assert.equal(teachers[0].name, "Петров Дмитрий Сергеевич");
  assert.equal(teachers[9].name, "Тихонова Мария Сергеевна");
  assert.equal(teachers[0].tariffs[1].price, 18000);
  assert.equal(teachers[3].tariffs[2].from, true);
});

test("поиск учитывает ФИО, ё/е, программу, регистр, направление и избранное", () => {
  assert.equal(filterTeachers({ query: "  ФЕДОРОВ " })[0].id, "teacher-4");
  assert.equal(filterTeachers({ query: "CRISPR" })[0].id, "teacher-2");
  assert.equal(filterTeachers({ category: "Дизайн" })[0].id, "teacher-7");
  assert.equal(filterTeachers({ favorites: [] }).length, 0);
  assert.deepEqual(
    filterTeachers({ favorites: ["teacher-2"] }).map((t) => t.id),
    ["teacher-2"],
  );
  assert.equal(
    filterCourses({ query: "CRISPR" })[0].title,
    "Молекулярная биология",
  );
  assert.equal(filterCourses({ category: "Математика и ML" }).length, 3);
  assert.equal(filterTeachers({ query: "zzzzzz" }).length, 0);
});

test("сортировка не изменяет исходный порядок данных", () => {
  assert.equal(filterTeachers({ sort: "price" })[0].id, "teacher-3");
  assert.equal(filterTeachers({ sort: "experience" })[0].id, "teacher-4");
  assert.equal(teachers[0].id, "teacher-1");
});

test("маршруты и склонения стажа", () => {
  assert.deepEqual(parseRoute("#/courses/course-1-2"), {
    page: "courses",
    id: "course-1-2",
  });
  assert.deepEqual(parseRoute(""), { page: "", id: "" });
  assert.equal(years(11), "11 лет");
  assert.equal(years(12), "12 лет");
  assert.equal(years(21), "21 год");
  assert.equal(years(24), "24 года");
});

test("запись: контакты, дата, организация и согласие обязательны", () => {
  const valid = {
    name: "Анна",
    email: "anna@example.ru",
    phone: "+7 (999) 123-45-67",
    date: "2026-11-20",
    consent: "on",
    audience: "person",
  };
  assert.equal(validateBooking(valid, "2026-11-20"), "");
  for (const override of [
    { name: " " },
    { email: "wrong" },
    { phone: "abc9991234567" },
    { phone: "123" },
    { date: "2026-11-19" },
    { date: "2027-02-30" },
    { date: "" },
    { consent: "" },
    { audience: "company", company: "" },
  ]) {
    assert.notEqual(
      validateBooking({ ...valid, ...override }, "2026-11-20"),
      "",
    );
  }
  assert.equal(
    validateBooking(
      { ...valid, audience: "company", company: "Учебная организация" },
      "2026-11-20",
    ),
    "",
  );
});

test("хранилище восстанавливается после некорректного JSON и сообщает об ошибке записи", () => {
  const data = new Map();
  const memory = {
    getItem: (key) => data.get(key),
    setItem: (key, value) => data.set(key, value),
  };
  assert.equal(writeList("requests", [{ id: "one" }], memory), true);
  assert.deepEqual(readList("requests", memory), [{ id: "one" }]);
  data.set("requests", "{broken");
  assert.deepEqual(readList("requests", memory), []);
  data.set("requests", "{}");
  assert.deepEqual(readList("requests", memory), []);
  assert.equal(
    writeList("requests", [], {
      setItem() {
        throw new Error("QuotaExceededError");
      },
    }),
    false,
  );
  assert.deepEqual(
    readList("requests", {
      getItem() {
        throw new Error("SecurityError");
      },
    }),
    [],
  );
});
