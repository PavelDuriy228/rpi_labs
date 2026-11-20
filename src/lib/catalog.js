import teachers from "../data/teachers.json" with { type: "json" };

export { teachers };
export const categories = teachers.map((teacher) => teacher.category);
export const courses = teachers.flatMap((teacher) =>
  teacher.courses.map((course) => ({ ...course, teacher })),
);
export const money = (value) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(value);
export const years = (value) =>
  `${value} ${value % 10 === 1 && value % 100 !== 11 ? "год" : value % 10 >= 2 && value % 10 <= 4 && (value % 100 < 12 || value % 100 > 14) ? "года" : "лет"}`;
export const normalize = (value) =>
  value.toLocaleLowerCase("ru-RU").replaceAll("ё", "е").trim();

export function filterTeachers({
  query = "",
  category = "",
  sort = "default",
  favorites = null,
} = {}) {
  const search = normalize(query);
  const results = teachers.filter(
    (teacher) =>
      (!category || teacher.category === category) &&
      (!favorites || favorites.includes(teacher.id)) &&
      normalize(
        [
          teacher.name,
          teacher.category,
          teacher.education,
          ...teacher.courses.flatMap((course) => [
            course.title,
            course.description,
            ...course.topics,
          ]),
        ].join(" "),
      ).includes(search),
  );
  if (sort === "price")
    results.sort((a, b) => a.tariffs[0].price - b.tariffs[0].price);
  if (sort === "experience")
    results.sort((a, b) => b.experience - a.experience);
  if (sort === "name")
    results.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  return results;
}

export function filterCourses({ query = "", category = "" } = {}) {
  return courses.filter(
    (course) =>
      (!category || course.teacher.category === category) &&
      normalize(
        [
          course.title,
          course.description,
          course.teacher.name,
          ...course.topics,
        ].join(" "),
      ).includes(normalize(query)),
  );
}

export function parseRoute(hash) {
  const [page = "", id = ""] = hash.replace(/^#\/?/, "").split("/");
  return { page, id };
}

export function localDate() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function validateBooking(values, today = localDate()) {
  if (!values.name?.trim() || values.name.trim().length < 2)
    return "Укажите имя: минимум два символа.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email || ""))
    return "Укажите корректный email.";
  if (
    !/^\+?[\d\s()–-]+$/.test(values.phone || "") ||
    !/^[78]?\d{10}$/.test(values.phone.replace(/\D/g, ""))
  )
    return "Укажите телефон: 10 цифр или 11 цифр, начиная с 7 или 8.";
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(values.date || "") ||
    values.date < today ||
    Number.isNaN(Date.parse(values.date)) ||
    new Date(values.date).toISOString().slice(0, 10) !== values.date
  )
    return "Выберите сегодняшнюю или будущую дату.";
  if (values.audience === "company" && !values.company?.trim())
    return "Укажите название организации.";
  if (!values.consent)
    return "Подтвердите согласие на сохранение данных в этом браузере.";
  return "";
}
