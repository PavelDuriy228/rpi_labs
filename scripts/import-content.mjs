import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const source = readFileSync(new URL("../docs/lecturer-source.md", import.meta.url), "utf8");
const categories = [
  "Программирование",
  "Биология и медицина",
  "Экономика",
  "Архитектура",
  "Физика",
  "Русский язык",
  "Дизайн",
  "Психология",
  "Математика и ML",
  "Международные отношения",
];
const teachers = [];
let teacher,
  course,
  tariffs = false;
for (const raw of source.split(/\r?\n/)) {
  const line = raw.trim();
  const name = line.match(
    /^[1-5]\.\s+([А-ЯЁ][а-яё]+\s+[А-ЯЁ][а-яё]+\s+[А-ЯЁ][а-яё]+)$/u,
  );
  if (name) {
    const index = teachers.length;
    teacher = {
      id: `teacher-${index + 1}`,
      name: name[1],
      category: categories[index],
      portrait: index,
      courses: [],
      tariffs: [],
    };
    teachers.push(teacher);
    course = undefined;
    tariffs = false;
  } else if (teacher && line.startsWith("Образование:")) {
    teacher.education = line.replace("Образование:", "").trim();
  } else if (teacher && line.startsWith("Стаж:")) {
    teacher.experience = Number(line.match(/\d+/)[0]);
  } else if (teacher && line.startsWith("Учёная степень:")) {
    teacher.degree = line
      .replace("Учёная степень:", "")
      .trim()
      .replace(/\.$/, "");
  } else if (teacher && line === "Тарифы:") {
    tariffs = true;
  } else if (teacher && line.startsWith("●")) {
    const value = line.replace(/^●\s*/, "");
    if (tariffs) {
      const split = value.lastIndexOf(":");
      const priceText = value.slice(split + 1).trim();
      teacher.tariffs.push({
        title: value.slice(0, split),
        price: Number(priceText.replace(/\D/g, "")),
        from: priceText.startsWith("от"),
        priceText,
      });
    } else {
      const [title, ...description] = value.split(" — ");
      course = {
        id: `course-${teachers.length}-${teacher.courses.length + 1}`,
        title,
        description: description.join(" — "),
        topics: [],
      };
      teacher.courses.push(course);
    }
  } else if (teacher && course && !tariffs && /^\d+\.\s/.test(line)) {
    course.topics.push(line.replace(/^\d+\.\s*/, ""));
  }
}
if (
  teachers.length !== 10 ||
  teachers.some(
    (t) =>
      t.courses.length !== 3 ||
      t.tariffs.length !== 3 ||
      t.courses.some((c) => c.topics.length !== 10),
  )
) {
  throw new Error(
    "Не удалось импортировать все данные: нужны 10 преподавателей, 30 дисциплин, 300 тем и 30 тарифов.",
  );
}
mkdirSync(new URL("../src/data/", import.meta.url), { recursive: true });
writeFileSync(
  new URL("../src/data/teachers.json", import.meta.url),
  JSON.stringify(teachers, null, 2) + "\n",
);
console.log(
  "Импортированы 10 преподавателей, 30 дисциплин, 300 тем и 30 тарифов из docs/lecturer-source.md.",
);
