import { Link } from "react-router-dom";
import { useState } from "react";

const links = [
  ["", "Главная"],
  ["partners", "Партнеры"],
  ["about", "О нас"],
  ["lecturers", "Лекторы"],
];

export default function Header({ page, requestCount }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="header container">
      <div className="mobile-brand">Учебная платформа</div>
      <button
        className="menu-toggle"
        aria-label="Меню навигации"
        aria-expanded={open}
        aria-controls="main-nav"
        onClick={() => setOpen(!open)}
      >
        Меню
      </button>
      <nav
        id="main-nav"
        aria-label="Основная навигация"
        className={`navigation ${open ? "is-open" : ""}`}
      >
        {links.map(([path, label]) => (
          <Link
            key={path}
            to={`/${path}`}
            aria-current={page === path ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
        <div className="extra-nav">
          <Link
            to="/courses"
            aria-current={page === "courses" ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            Курсы
          </Link>
          <Link
            to="/requests"
            aria-current={page === "requests" ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            Мои записи
            {requestCount > 0 && <span className="count">{requestCount}</span>}
          </Link>
        </div>
      </nav>
    </header>
  );
}
