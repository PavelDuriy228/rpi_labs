import { Link } from "react-router-dom";
import { useState } from "react";
import { teachers, money } from "../lib/catalog.js";
import { EmptyState, Dialog } from "../components/UI.jsx";

export default function Requests({ requests, onRemove }) {
  const [removing, setRemoving] = useState(null);
  const [error, setError] = useState("");
  return (
    <section className="requests-page">
      <div className="page-intro">
        <p className="eyebrow">Ваш план обучения</p>
        <h1>Мои записи</h1>
        <p>
          Здесь хранятся записи, сохранённые в этом браузере на этом устройстве.
        </p>
      </div>
      <div className="notice">
        Учебная версия. Записи не отправляются преподавателям и не подтверждают
        бронирование. Контактные данные доступны только в вашем браузере.
      </div>
      {!requests.length ? (
        <EmptyState title="Первый шаг к новым знаниям">
          <span>
            Пока нет записей. <Link to="/lecturers">Выберите преподавателя</Link> и
            подходящую дисциплину.
          </span>
        </EmptyState>
      ) : (
        <div className="request-list">
          {requests.map((request) => {
            const teacher = teachers.find(
              (value) => value.id === request.teacherId,
            );
            const course = teacher?.courses.find(
              (value) => value.id === request.courseId,
            );
            const tariff = teacher?.tariffs[request.tariffIndex];
            if (!teacher || !course || !tariff) return null;
            return (
              <article className="request-card" key={request.id}>
                <div>
                  <span className="tag">Сохранено локально</span>
                  <h2>
                    <Link to={`/courses/${course.id}`}>{course.title}</Link>
                  </h2>
                  <p>
                    <Link to={`/lecturers/${teacher.id}`}>{teacher.name}</Link>
                  </p>
                  <p className="muted">
                    {new Date(`${request.date}T12:00:00`).toLocaleDateString(
                      "ru-RU",
                    )}{" "}
                    · {request.format === "online" ? "Онлайн" : "Очно"}
                  </p>
                  <p className="small">
                    {tariff.title} · {tariff.from ? "от " : ""}
                    {money(tariff.price)}
                  </p>
                  {request.company && (
                    <p className="small">Организация: {request.company}</p>
                  )}
                  {request.comment && (
                    <p className="request-comment">{request.comment}</p>
                  )}
                </div>
                <button
                  className="text-button danger"
                  onClick={() => {
                    setError("");
                    setRemoving(request.id);
                  }}
                >
                  Удалить запись
                </button>
              </article>
            );
          })}
        </div>
      )}
      {removing && (
        <Dialog title="Удалить запись?" onClose={() => setRemoving(null)}>
          <p>Запись и её контактные данные будут удалены из этого браузера.</p>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <div className="dialog-actions">
            <button
              className="button secondary"
              onClick={() => setRemoving(null)}
            >
              Оставить
            </button>
            <button
              className="button danger-button"
              onClick={() => {
                if (onRemove(removing)) setRemoving(null);
                else
                  setError(
                    "Не удалось обновить локальное хранилище. Повторите попытку.",
                  );
              }}
            >
              Удалить
            </button>
          </div>
        </Dialog>
      )}
    </section>
  );
}
