import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import BookingDialog from "./components/BookingDialog.jsx";
import HomePage from "./pages/HomePage.jsx";
import LecturersPage from "./pages/LecturersPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import PartnersPage from "./pages/PartnersPage.jsx";
import Catalog from "./pages/Catalog.jsx";
import LecturerDetailPage from "./pages/LecturerDetailPage.jsx";
import { CourseDetails, NotFound } from "./pages/Details.jsx";
import Requests from "./pages/Requests.jsx";
import { teachers } from "./lib/catalog.js";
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
  const { pathname, hash, key } = useLocation();
  const legacyPath =
    pathname === "/" && /^#\/(?!\/)[a-z0-9/-]*$/i.test(hash)
      ? hash.slice(1)
      : null;
  const [favorites, setFavorites] = useState(loadFavorites);
  const [requests, setRequests] = useState(loadRequests);
  const [booking, setBooking] = useState(null);
  const [storageError, setStorageError] = useState("");
  useEffect(() => {
    function syncStorage(event) {
      if (event.key === REQUESTS_KEY || event.key === null)
        setRequests(loadRequests());
      if (event.key === FAVORITES_KEY || event.key === null)
        setFavorites(loadFavorites());
    }
    window.addEventListener("storage", syncStorage);
    return () => window.removeEventListener("storage", syncStorage);
  }, []);
  useEffect(() => {
    setBooking(null);
  }, [key]);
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
  return (
    <>
      <Layout
        requestCount={requests.length}
        storageError={storageError}
        onDismissError={() => setStorageError("")}
      >
        <Routes>
          <Route
            path="/"
            element={
              legacyPath ? <Navigate to={legacyPath} replace /> : <HomePage {...shared} />
            }
          />
          <Route path="/lecturers" element={<LecturersPage {...shared} />} />
          <Route
            path="/lecturers/:id"
            element={<LecturerDetailPage onBook={setBooking} />}
          />
          <Route path="/courses" element={<Catalog type="courses" {...shared} />} />
          <Route path="/courses/:id" element={<CourseDetails onBook={setBooking} />} />
          <Route path="/partners" element={<PartnersPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="/requests"
            element={<Requests requests={requests} onRemove={removeRequest} />}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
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
