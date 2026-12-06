import { Link, useNavigate, useParams } from "react-router-dom";
import { teachers, years } from "../lib/catalog.js";
import { Portrait, SectionHeading } from "../components/UI.jsx";
import { Tabs, Tab, Panel } from "../components/Tabs.jsx";
import { NotFound, Tariffs } from "./Details.jsx";

export default function LecturerDetailPage({ onBook }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const teacher = teachers.find((value) => value.id === id);
  if (!teacher) return <NotFound />;
  return (
    <div className="details-page">
      <button
        type="button"
        className="breadcrumb"
        onClick={() => navigate("/lecturers")}
      >
        Назад к списку
      </button>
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
              <Link to={`/courses/${course.id}`} className="text-link">
                Страница дисциплины
              </Link>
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
