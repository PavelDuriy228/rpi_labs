import { Link } from "react-router-dom";
import { useState } from "react";
import { teachers, money, localDate, validateBooking } from "../lib/catalog.js";
import { Dialog } from "./UI.jsx";

export default function BookingDialog({ selection, onClose, onSave }) {
  const teacher =
    teachers.find((item) => item.id === selection.teacherId) || teachers[0];
  const [courseId, setCourseId] = useState(
    selection.courseId || teacher.courses[0].id,
  );
  const [tariffIndex, setTariffIndex] = useState(selection.tariffIndex ?? 0);
  const [audience, setAudience] = useState("person");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(null);
  const tariff = teacher.tariffs[tariffIndex];
  function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const invalid = validateBooking(values);
    if (invalid) {
      setError(invalid);
      return;
    }
    const request = {
      id: crypto.randomUUID(),
      teacherId: teacher.id,
      courseId,
      tariffIndex,
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      date: values.date,
      format: values.format,
      audience,
      company: values.company?.trim() || "",
      comment: values.comment?.trim() || "",
      createdAt: new Date().toISOString(),
    };
    if (!onSave(request)) {
      setError(
        "Браузер не разрешает сохранить запись. Разрешите локальное хранилище и повторите попытку.",
      );
      return;
    }
    setError("");
    setSaved(request);
  }
  return (
    <Dialog
      title={saved ? "Запись сохранена" : "Запись на занятие"}
      onClose={onClose}
    >
      {saved ? (
        <div className="booking-success" role="status">
          <div className="success-mark" aria-hidden="true">
            ✓
          </div>
          <h3>
            {teacher.courses.find((course) => course.id === courseId).title}
          </h3>
          <p>{teacher.name}</p>
          <p>
            {new Date(`${saved.date}T12:00:00`).toLocaleDateString("ru-RU", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}{" "}
            · {saved.format === "online" ? "Онлайн" : "Очно"}
          </p>
          <div className="notice">
            Запись сохранена только в этом браузере. Это учебная версия: заявка
            не отправляется преподавателю, дата не бронируется и оплата не
            проводится.
          </div>
          <Link className="button" to="/requests" onClick={onClose}>
            Перейти к моим записям
          </Link>
        </div>
      ) : (
        <form className="booking-form" onSubmit={submit}>
          <p className="muted">{teacher.name}</p>
          <label>
            Дисциплина
            <select
              aria-label="Дисциплина"
              name="courseId"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
            >
              {teacher.courses.map((course) => (
                <option value={course.id} key={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Тариф
            <select
              aria-label="Тариф"
              name="tariffIndex"
              value={tariffIndex}
              onChange={(e) => setTariffIndex(Number(e.target.value))}
            >
              {teacher.tariffs.map((item, index) => (
                <option value={index} key={item.title}>
                  {item.title} — {item.priceText}
                </option>
              ))}
            </select>
          </label>
          <div className="booking-price">
            <span>Стоимость выбранного тарифа</span>
            <strong>
              {tariff.from ? "от " : ""}
              {money(tariff.price)}
            </strong>
          </div>
          <fieldset className="radio-group">
            <legend>Для кого занятие</legend>
            <label>
              <input
                type="radio"
                name="audience"
                value="person"
                checked={audience === "person"}
                onChange={() => setAudience("person")}
              />
              Для себя
            </label>
            <label>
              <input
                type="radio"
                name="audience"
                value="company"
                checked={audience === "company"}
                onChange={() => setAudience("company")}
              />
              Для организации
            </label>
          </fieldset>
          {audience === "company" && (
            <label>
              Название организации
              <input
                name="company"
                autoComplete="organization"
                maxLength="150"
                required
              />
            </label>
          )}
          <div className="form-row">
            <label>
              Ваше имя
              <input
                name="name"
                autoComplete="name"
                placeholder="Как к вам обращаться"
                minLength="2"
                maxLength="100"
                required
              />
            </label>
            <label>
              Email
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="name@example.ru"
                maxLength="150"
                required
              />
            </label>
          </div>
          <label>
            Телефон
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              placeholder="+7 (999) 123-45-67"
              maxLength="25"
              required
            />
          </label>
          <div className="form-row">
            <label>
              Желаемая дата
              <input type="date" name="date" min={localDate()} required />
            </label>
            <label>
              Формат
              <select aria-label="Формат" name="format">
                <option value="online">Онлайн</option>
                <option value="offline">Очно</option>
              </select>
            </label>
          </div>
          <label>
            Ваши цели и пожелания{" "}
            <span className="muted small">(необязательно)</span>
            <textarea
              name="comment"
              rows="3"
              maxLength="1000"
              placeholder="Что хотите изучить и какое время вам удобно?"
            />
          </label>
          <label className="checkbox-label">
            <input type="checkbox" name="consent" required />
            Согласен сохранить контактные данные локально в этом браузере.
          </label>
          <p className="notice small">
            Учебная версия: запись сохраняется на этом устройстве. Данные не
            отправляются, дата не бронируется, оплата отсутствует.
          </p>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="button full-width" type="submit">
            Сохранить запись
          </button>
        </form>
      )}
    </Dialog>
  );
}
