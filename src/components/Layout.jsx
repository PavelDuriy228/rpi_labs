import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import Header from "./Header.jsx";

const pageTitles = {
  "": "Главная",
  lecturers: "Лекторы",
  courses: "Дисциплины",
  partners: "Партнеры",
  about: "О нас",
  requests: "Мои записи",
};

export default function Layout({
  children,
  requestCount,
  storageError,
  onDismissError,
}) {
  const { pathname } = useLocation();
  const page = pathname.split("/")[1].toLowerCase();
  const mainRef = useRef(null);

  useEffect(() => {
    document.title = `${pageTitles[page] || "Страница не найдена"} — Учебная платформа`;
    window.scrollTo({ top: 0, behavior: "instant" });
    mainRef.current?.focus({ preventScroll: true });
  }, [page, pathname]);

  return (
    <>
      <a
        href="#main-content"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
      >
        Перейти к содержимому
      </a>
      <Header page={page} requestCount={requestCount} />
      {storageError && (
        <div className="container form-error" role="alert">
          {storageError}
          <button type="button" className="text-button" onClick={onDismissError}>
            Закрыть
          </button>
        </div>
      )}
      <main id="main-content" ref={mainRef} tabIndex="-1" className="container">
        {children}
      </main>
      <footer className="footer container">
        <div>
          <Link className="footer-brand" to="/">
            Учебная платформа
          </Link>
          <p>Знания, которые работают.</p>
        </div>
        <div className="footer-links">
          <Link to="/lecturers">Преподаватели</Link>
          <Link to="/courses">Дисциплины</Link>
          <Link to="/about">О платформе</Link>
          <Link to="/requests">Мои записи</Link>
        </div>
      </footer>
    </>
  );
}
