import { Link } from "react-router-dom";
import { useState } from "react";
import { filterTeachers, filterCourses, money } from "../lib/catalog.js";
import TeacherCard from "../components/TeacherCard.jsx";
import Filters from "../components/Filters.jsx";
import { EmptyState } from "../components/UI.jsx";

export default function Catalog({
  type = "lecturers",
  favorites,
  onFavorite,
  onBook,
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("default");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const isTeachers = type === "lecturers";
  const results = isTeachers
    ? filterTeachers({
        query,
        category,
        sort,
        favorites: onlyFavorites ? favorites : null,
      })
    : filterCourses({ query, category });
  const reset = () => {
    setQuery("");
    setCategory("");
    setSort("default");
    setOnlyFavorites(false);
  };
  return (
    <section className="catalog-page">
      <div className="page-intro">
        <p className="eyebrow">
          {isTeachers
            ? "Найдите своего преподавателя"
            : "От фундаментальных знаний к практике"}
        </p>
        <h1>{isTeachers ? "Лекторы" : "Каталог дисциплин"}</h1>
        <p>
          {isTeachers
            ? "10 экспертов, 10 направлений. Выбирайте по интересам, опыту и стоимости занятий."
            : "30 дисциплин и 300 тем. Изучите программу и выберите, с чего начать."}
        </p>
      </div>
      <Filters
        query={query}
        onQuery={setQuery}
        category={category}
        onCategory={setCategory}
        sort={sort}
        onSort={isTeachers ? setSort : undefined}
        onlyFavorites={onlyFavorites}
        onFavorites={isTeachers ? setOnlyFavorites : undefined}
      />
      <div className="results-line">
        <p aria-live="polite">
          Найдено: <strong>{results.length}</strong>
        </p>
        {(query || category || onlyFavorites || sort !== "default") && (
          <button className="text-button" onClick={reset}>
            Сбросить фильтры
          </button>
        )}
      </div>
      {!results.length ? (
        <EmptyState onReset={reset}>
          Попробуйте другую тему или выберите все направления.
        </EmptyState>
      ) : isTeachers ? (
        <div className="teacher-grid">
          {results.map((teacher) => (
            <TeacherCard
              key={teacher.id}
              teacher={teacher}
              favorite={favorites.includes(teacher.id)}
              onFavorite={onFavorite}
              onBook={onBook}
            />
          ))}
        </div>
      ) : (
        <div className="course-grid">
          {results.map((course) => (
            <article className="course-card" key={course.id}>
              <span className="tag">{course.teacher.category}</span>
              <h2>
                <Link to={`/courses/${course.id}`}>{course.title}</Link>
              </h2>
              <p>{course.description}</p>
              <p className="small muted">10 тем · Онлайн или очно</p>
              <Link
                to={`/lecturers/${course.teacher.id}`}
                className="course-teacher"
              >
                {course.teacher.name}
              </Link>
              <div className="card-bottom">
                <strong>
                  {money(course.teacher.tariffs[0].price)}
                  <span className="small muted"> / 60 мин</span>
                </strong>
                <Link className="text-link" to={`/courses/${course.id}`}>
                  Программа
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
