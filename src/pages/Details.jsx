import { teachers, courses, money, years } from "../lib/catalog.js";
import { Portrait, EmptyState, SectionHeading } from "../components/UI.jsx";
import { Tabs, Tab, Panel } from "../components/Tabs.jsx";

export function TeacherDetails({ id, onBook }) {
  const teacher = teachers.find((value) => value.id === id);
  if (!teacher) return <NotFound />;
  return (
    <div className="details-page">
      <a href="#/lecturers" className="breadcrumb">
        Все преподаватели
      </a>
      <section className="teacher-profile">
        <div className="profile-photo">
          <Portrait teacher={teacher} />
          <div className="portrait-underline" />
          <p className="muted">Онлайн и очно</p>
        </div>
        <div>
          <span className="tag">{teacher.category}</span>
          <h1>{teacher.name}</h1>
          <dl className="profile-facts">
            <div>
              <dt>Образование</dt>
              <dd>{teacher.education}</dd>
            </div>
            <div>
              <dt>Стаж преподавания</dt>
              <dd>{years(teacher.experience)}</dd>
            </div>
            <div>
              <dt>Учёная степень</dt>
              <dd>
                {teacher.degree === "нет"
                  ? "Без учёной степени"
                  : teacher.degree}
              </dd>
            </div>
          </dl>
          <button
            className="button"
            onClick={() => onBook({ teacherId: teacher.id })}
          >
            Записаться на занятие
          </button>
        </div>
      </section>
      <Tabs key={teacher.id} defaultValue="courses">
        <div className="tab-list" role="tablist" aria-label="Информация о лекторе">
          <Tab value="courses">Курсы</Tab>
          <Tab value="tariffs">Тарифы</Tab>
          <Tab value="contacts">Контакты</Tab>
        </div>
        <Panel value="courses">
          <TeacherCourses teacher={teacher} onBook={onBook} />
        </Panel>
        <Panel value="tariffs">
          <Tariffs teacher={teacher} onBook={onBook} />
        </Panel>
        <Panel value="contacts">
          <section className="section">
            <SectionHeading title="Контакты" />
            <p className="muted">Телефон и email лектора не опубликованы.</p>
          </section>
        </Panel>
      </Tabs>
    </div>
  );
}

function TeacherCourses({ teacher, onBook }) {
  return (
    <section className="section">
      <SectionHeading
        label="Выберите, что интересно вам"
        title="Дисциплины и программы"
      />
      <div className="programs">
        {teacher.courses.map((course) => (
          <details className="program" key={course.id}>
            <summary>
              <span>
                {course.title}
                <small>10 тем</small>
              </span>
            </summary>
            <p>{course.description}</p>
            <ol className="topic-list">
              {course.topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ol>
            <div className="program-actions">
              <a href={`#/courses/${course.id}`} className="text-link">
                Страница дисциплины
              </a>
              <button
                className="button secondary"
                onClick={() =>
                  onBook({ teacherId: teacher.id, courseId: course.id })
                }
              >
                Выбрать дисциплину
              </button>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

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

export function CourseDetails({ id, onBook }) {
  const course = courses.find((value) => value.id === id);
  if (!course) return <NotFound />;
  return (
    <div className="details-page">
      <a href="#/courses" className="breadcrumb">
        Все дисциплины
      </a>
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
        <a className="course-author" href={`#/lecturers/${course.teacher.id}`}>
          <Portrait teacher={course.teacher} />
          <div>
            <span className="small muted">Ваш преподаватель</span>
            <h2>{course.teacher.name}</h2>
            <p>{years(course.teacher.experience)} преподавания</p>
            <span className="text-link">Профиль преподавателя</span>
          </div>
        </a>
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
      <a href="#/lecturers">Перейти к преподавателям</a>.
    </EmptyState>
  );
}
