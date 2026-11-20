import { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import BookingDialog from "./components/BookingDialog.jsx";
import Home, { About, Partners, FAQ } from "./pages/Home.jsx";
import Catalog from "./pages/Catalog.jsx";
import { TeacherDetails, CourseDetails, NotFound } from "./pages/Details.jsx";
import Requests from "./pages/Requests.jsx";
import { parseRoute, teachers } from "./lib/catalog.js";
import {
  readList,
  writeList,
  REQUESTS_KEY,
  FAVORITES_KEY,
} from "./lib/storage.js";

function loadFavorites() {
  return readList(FAVORITES_KEY).filter((id) =>
    teachers.some((teacher) => teacher.id === id),
  );
}
function loadRequests() {
  return readList(REQUESTS_KEY).filter(
    (value) =>
      value &&
      typeof value.id === "string" &&
      typeof value.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
      teachers.some(
        (teacher) =>
          teacher.id === value.teacherId &&
          teacher.courses.some((course) => course.id === value.courseId) &&
          teacher.tariffs[value.tariffIndex],
      ),
  );
}

export default function App() {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  const [favorites, setFavorites] = useState(loadFavorites);
  const [requests, setRequests] = useState(loadRequests);
  const [booking, setBooking] = useState(null);
  const [storageError, setStorageError] = useState("");
  useEffect(() => {
    function changeRoute() {
      setRoute(parseRoute(window.location.hash));
      setBooking(null);
    }
    function syncStorage(event) {
      if (event.key === REQUESTS_KEY || event.key === null)
        setRequests(loadRequests());
      if (event.key === FAVORITES_KEY || event.key === null)
        setFavorites(loadFavorites());
    }
    window.addEventListener("hashchange", changeRoute);
    window.addEventListener("storage", syncStorage);
    return () => {
      window.removeEventListener("hashchange", changeRoute);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);
  useEffect(() => {
    const titles = {
      "": "Главная",
      lecturers: "Лекторы",
      courses: "Дисциплины",
      partners: "Партнеры",
      about: "О нас",
      requests: "Мои записи",
    };
    document.title = `${titles[route.page] || "Страница не найдена"} — Учебная платформа`;
    window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }, [route]);
  function toggleFavorite(id) {
    const next = favorites.includes(id)
      ? favorites.filter((value) => value !== id)
      : [...favorites, id];
    if (!writeList(FAVORITES_KEY, next)) {
      setStorageError(
        "Браузер не разрешает сохранить избранное. Проверьте настройки локального хранилища.",
      );
      return;
    }
    setStorageError("");
    setFavorites(next);
  }
  function saveRequest(request) {
    const next = [request, ...loadRequests()];
    if (!writeList(REQUESTS_KEY, next)) return false;
    setRequests(next);
    return true;
  }
  function removeRequest(id) {
    const next = loadRequests().filter((value) => value.id !== id);
    if (!writeList(REQUESTS_KEY, next)) return false;
    setRequests(next);
    return true;
  }
  const shared = { favorites, onFavorite: toggleFavorite, onBook: setBooking };
  let content;
  switch (route.page) {
    case "":
      content = <Home {...shared} />;
      break;
    case "lecturers":
      content = route.id ? (
        <TeacherDetails id={route.id} onBook={setBooking} />
      ) : (
        <Catalog key="teachers" {...shared} />
      );
      break;
    case "courses":
      content = route.id ? (
        <CourseDetails id={route.id} onBook={setBooking} />
      ) : (
        <Catalog key="courses" type="courses" {...shared} />
      );
      break;
    case "partners":
      content = (
        <>
          <h1 className="sr-only">Партнеры</h1>
          <Partners standalone />
          <section className="company-banner">
            <div>
              <h2>Знания для вашей команды</h2>
              <p>
                Выберите преподавателя и оставьте пожелания к корпоративной
                программе.
              </p>
            </div>
            <a href="#/lecturers" className="button">
              Выбрать эксперта
            </a>
          </section>
        </>
      );
      break;
    case "about":
      content = (
        <>
          <h1 className="sr-only">О платформе</h1>
          <About standalone />
          <FAQ />
        </>
      );
      break;
    case "requests":
      content = <Requests requests={requests} onRemove={removeRequest} />;
      break;
    default:
      content = <NotFound />;
  }
  return (
    <>
      <a
        href="#main-content"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content").focus();
        }}
      >
        Перейти к содержимому
      </a>
      <Header page={route.page} requestCount={requests.length} />
      {storageError && (
        <div className="container form-error" role="alert">
          {storageError}
          <button className="text-button" onClick={() => setStorageError("")}>
            Закрыть
          </button>
        </div>
      )}
      <main id="main-content" tabIndex="-1" className="container">
        {content}
      </main>
      <footer className="footer container">
        <div>
          <a className="footer-brand" href="#/">
            Учебная платформа
          </a>
          <p>Знания, которые работают.</p>
        </div>
        <div className="footer-links">
          <a href="#/lecturers">Преподаватели</a>
          <a href="#/courses">Дисциплины</a>
          <a href="#/about">О платформе</a>
          <a href="#/requests">Мои записи</a>
        </div>
        <p className="small muted footer-note">
          Учебный проект · React
          <br />
          Данные из задания. Без отправки заявок и оплаты.
        </p>
      </footer>
      {booking && (
        <BookingDialog
          selection={booking}
          onClose={() => setBooking(null)}
          onSave={saveRequest}
        />
      )}
    </>
  );
}
