import { Link } from "react-router-dom";
import { money, years } from "../lib/catalog.js";
import { Portrait } from "./UI.jsx";

/** teacher: ФИО, образование, стаж, учёная степень, дисциплины и тарифы. */
export default function TeacherCard({ teacher, favorite, onFavorite, onBook }) {
  if (import.meta.env.DEV) console.log("Рендер карточки: " + teacher.name);

  return (
    <article className="teacher-card">
      <Link
        to={`/lecturers/${teacher.id}`}
        className="teacher-photo-link"
        aria-label={`Подробнее: ${teacher.name}`}
      >
        <Portrait teacher={teacher} />
      </Link>
      <div className="teacher-card-body">
        <div className="card-topline">
          <span className="tag">{teacher.category}</span>
          <button
            className={`favorite-button ${favorite ? "selected" : ""}`}
            aria-label={`${favorite ? "Убрать из избранного" : "Добавить в избранное"}: ${teacher.name}`}
            aria-pressed={favorite}
            onClick={() => onFavorite(teacher.id)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill={favorite ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M12 20.5 3.5 12A5.5 5.5 0 0 1 12 5.1 5.5 5.5 0 0 1 20.5 12Z" />
            </svg>
          </button>
        </div>
        <h3>
          <Link to={`/lecturers/${teacher.id}`}>{teacher.name}</Link>
        </h3>
        <p className="muted">{years(teacher.experience)} преподавания</p>
        <p className="teacher-education">{teacher.education}</p>
        <ul className="subject-list">
          {teacher.courses.map((course) => (
            <li key={course.id}>
              <Link to={`/courses/${course.id}`}>{course.title}</Link>
            </li>
          ))}
        </ul>
        <div className="card-bottom">
          <div>
            <span className="small muted">60 минут</span>
            <strong>{money(teacher.tariffs[0].price)}</strong>
          </div>
          <button
            className="button small-button"
            onClick={() => onBook({ teacherId: teacher.id })}
          >
            Записаться
          </button>
        </div>
      </div>
    </article>
  );
}
