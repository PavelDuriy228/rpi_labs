import { Link } from "react-router-dom";
import { Partners } from "./HomePage.jsx";

export default function PartnersPage() {
  return (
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
        <Link to="/lecturers" className="button">
          Выбрать эксперта
        </Link>
      </section>
    </>
  );
}
