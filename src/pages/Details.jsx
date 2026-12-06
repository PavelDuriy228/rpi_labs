import { Link, useParams } from "react-router-dom";
import { courses, money, years } from "../lib/catalog.js";
import { Portrait, EmptyState, SectionHeading } from "../components/UI.jsx";

export function Tariffs({ teacher, courseId, onBook }) {
  return (
    <section className="section">
      <SectionHeading
        label="Стоимость без скрытых платежей"
        title="Тарифы преподавателя"
      />
      <div className="tariff-grid">
        {teacher.tariffs.map((tariff, index) => (
          <article
            className={`tariff-card ${index === 1 ? "featured" : ""}`}
            key={tariff.title}
          >
            {index === 1 && (
              <span className="tariff-label">Регулярная практика</span>
            )}
            <h3>{tariff.title}</h3>
            <strong className="tariff-price">
              {tariff.from ? "от " : ""}
              {money(tariff.price)}
            </strong>
            {index === 1 && (
              <p className="muted">{money(tariff.price / 8)} за занятие</p>
            )}
            <button
              className={`button ${index === 1 ? "" : "secondary"}`}
              onClick={() =>
                onBook({ teacherId: teacher.id, courseId, tariffIndex: index })
              }
            >
              Выбрать тариф
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export function CourseDetails({ onBook }) {
  const { id } = useParams();
  const course = courses.find((value) => value.id === id);
  if (!course) return <NotFound />;
  return (
    <div className="details-page">
      <Link to="/courses" className="breadcrumb">
        Все дисциплины
      </Link>
      <section className="course-intro">
        <div>
          <span className="tag">{course.teacher.category}</span>
          <h1>{course.title}</h1>
          <p className="lead">{course.description}</p>
          <div className="chips">
            <span>10 тем</span>
            <span>Онлайн или очно</span>
            <span>Индивидуально и для команд</span>
          </div>
          <button
            className="button"
            onClick={() =>
              onBook({ teacherId: course.teacher.id, courseId: id })
            }
          >
            Записаться на дисциплину
          </button>
        </div>
        <Link className="course-author" to={`/lecturers/${course.teacher.id}`}>
          <Portrait teacher={course.teacher} />
          <div>
            <span className="small muted">Ваш преподаватель</span>
            <h2>{course.teacher.name}</h2>
            <p>{years(course.teacher.experience)} преподавания</p>
            <span className="text-link">Профиль преподавателя</span>
          </div>
        </Link>
      </section>
      <section className="section course-syllabus">
        <SectionHeading
          label="От первого знакомства к уверенной практике"
          title="Программа обучения"
        />
        <ol className="syllabus">
          {course.topics.map((topic, index) => {
            const split = topic.indexOf(":");
            return (
              <li key={topic}>
                <span className="topic-number">Тема {index + 1}</span>
                <div>
                  <h3>{split > -1 ? topic.slice(0, split) : topic}</h3>
                  {split > -1 && <p>{topic.slice(split + 1).trim()}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
      <Tariffs teacher={course.teacher} courseId={id} onBook={onBook} />
    </div>
  );
}

export function NotFound() {
  return (
    <EmptyState title="Страница не найдена">
      Возможно, ссылка устарела.{" "}
      <Link to="/lecturers">Перейти к преподавателям</Link>.
    </EmptyState>
  );
}
