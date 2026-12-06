import { Link } from "react-router-dom";
import { teachers, years } from "../lib/catalog.js";
import TeacherCard from "../components/TeacherCard.jsx";
import { SectionHeading } from "../components/UI.jsx";

export function About({ standalone = false }) {
  return (
    <section
      className={`about-section ${standalone ? "standalone" : ""}`}
      aria-labelledby="about-title"
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">Знакомство с платформой</p>
          <h2 id="about-title">Знания объединяют</h2>
        </div>
        <span className="section-note">Онлайн и очно · Для себя и команды</span>
      </div>
      <div className="about-copy">
        <p>
          Наша учебная платформа соединяет компании, образовательные учреждения
          и НКО с профессиональными лекторами, спикерами и тренерами.
        </p>
        <p>
          Мы упрощаем процесс подбора, бронирования и организации лекций,
          помогая находить экспертов, которые не просто делятся знаниями, но и
          вдохновляют аудиторию.
        </p>
      </div>
      <div className="stats">
        <div>
          <strong>10</strong>
          <span>преподавателей</span>
        </div>
        <div>
          <strong>30</strong>
          <span>дисциплин</span>
        </div>
        <div>
          <strong>300</strong>
          <span>тем для изучения</span>
        </div>
        <div>
          <strong>7–16</strong>
          <span>лет опыта у лекторов</span>
        </div>
      </div>
    </section>
  );
}

export function Partners({ standalone = false }) {
  return (
    <section
      className={`partners-section ${standalone ? "standalone" : ""}`}
      aria-labelledby="partners-title"
    >
      <SectionHeading
        label="Связь с практикой"
        title={<span id="partners-title">Партнеры платформы</span>}
      />
      <div className="partners-grid">
        <article className="partner">
          <a
            href="https://icl.ru/"
            target="_blank"
            rel="noreferrer"
            aria-label="Официальный сайт ICL, откроется в новой вкладке"
          >
            <img src="/assets/icl.jpg" alt="ICL" width="222" height="93" />
          </a>
          <p>
            ICL — высокотехнологичная, динамично развивающаяся группа компаний,
            входящая в число крупнейших ИТ-компаний России, предоставляющая весь
            спектр ИТ-услуг, проектов, решений и продуктов. Компания была
            основана в 1991 году на базе завода ЭВМ Казанским производственным
            объединением вычислительных систем (КПО ВС).
          </p>
        </article>
        <article className="partner">
          <a
            href="https://www.tatneft.ru/"
            target="_blank"
            rel="noreferrer"
            aria-label="Официальный сайт Татнефти, откроется в новой вкладке"
          >
            <img
              src="/assets/tatneft.jpg"
              alt="Татнефть"
              width="222"
              height="93"
            />
          </a>
          <p>
            «Татнефть» — одна из крупнейших российских
            вертикально-интегрированных компаний, в составе которой динамично
            развиваются нефтегазодобыча, нефтепереработка, нефтегазохимия, сеть
            АЗС, композитный кластер, электроэнергетика, разработка и
            производство оборудования для нефтегазовой отрасли и блок сервисных
            структур.
          </p>
        </article>
      </div>
      <p className="small muted">
        Партнеры представлены согласно учебному макету. Сайт является учебным
        проектом.
      </p>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="section">
      <SectionHeading
        label="От интереса к результату"
        title="Как начать обучение"
      />
      <div className="steps-grid">
        {[
          [
            "Выберите направление",
            "Найдите дисциплину, посмотрите программу из 10 тем и познакомьтесь с преподавателем.",
          ],
          [
            "Подберите формат",
            "Индивидуальное занятие, пакет встреч или программа для команды — тарифы указаны в профиле.",
          ],
          [
            "Оставьте запись",
            "Выберите удобную дату и сохраните заявку. В учебной версии она останется в вашем браузере.",
          ],
        ].map(([title, text], index) => (
          <article className="step" key={title}>
            <span className="step-index">Шаг {index + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function FAQ() {
  return (
    <section className="section faq">
      <SectionHeading label="Перед первым занятием" title="Частые вопросы" />
      {[
        [
          "Можно ли заниматься онлайн?",
          "Да. При записи можно выбрать онлайн-занятие или очную встречу. Дата и формат в заявке — ваши пожелания; реальное расписание в учебной версии не подтверждается.",
        ],
        [
          "Сколько стоит обучение?",
          "Индивидуальное занятие продолжительностью 60 минут стоит от 2 200 до 3 000 ₽ в зависимости от преподавателя. В профиле каждого лектора указаны пакеты и специальные форматы из задания.",
        ],
        [
          "Есть ли обучение для организаций?",
          "Да. Выберите «Для организации» в форме записи и укажите компанию. Есть корпоративные тренинги, проектное сопровождение и возможность подобрать программу по выбранной дисциплине.",
        ],
        [
          "Как выбрать подходящую дисциплину?",
          "В каталоге можно искать по названию, преподавателю и отдельным темам. На странице каждого курса представлены описание и все 10 тем программы.",
        ],
        [
          "Что происходит после записи?",
          "Это учебное приложение без сервера: запись сохраняется только в браузере на этом устройстве, письма не отправляются и оплата не проводится. В разделе «Мои записи» её можно посмотреть и удалить.",
        ],
      ].map(([question, answer]) => (
        <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </section>
  );
}

export default function HomePage({ favorites, onFavorite, onBook }) {
  return (
    <>
      <section className="hero" aria-label="Знакомство с преподавателями">
        <img
          className="hero-image"
          src="/assets/lecture.jpg"
          alt="Преподаватель проводит лекцию в аудитории"
          width="434"
          height="289"
          fetchPriority="high"
        />
        <div className="hero-content">
          <h1>
            Наши лекторы — признанные специалисты в своих областях, готовые
            делиться опытом и знаниями.
          </h1>
          <Link className="hero-link" to="/lecturers">
            НАЙТИ ЛЕКТОРА
          </Link>
        </div>
      </section>
      <About />
      <Partners />
      <section className="section">
        <SectionHeading
          label="Люди, у которых хочется учиться"
          title="Познакомьтесь с лекторами"
        >
          <Link className="text-link" to="/lecturers">
            Все 10 преподавателей
          </Link>
        </SectionHeading>
        <div className="teacher-grid">
          {[teachers[0], teachers[6], teachers[8]].map((teacher) => (
            <TeacherCard
              key={teacher.id}
              teacher={teacher}
              favorite={favorites.includes(teacher.id)}
              onFavorite={onFavorite}
              onBook={onBook}
            />
          ))}
        </div>
      </section>
      <HowItWorks />
      <section className="company-banner">
        <div>
          <p className="eyebrow">Обучение для организаций</p>
          <h2>Развивайте команду вместе</h2>
          <p>
            Лекции, практикумы и тренинги под задачи вашей компании. Начните с
            выбора эксперта.
          </p>
        </div>
        <Link className="button" to="/lecturers">
          Подобрать преподавателя
        </Link>
      </section>
      <FAQ />
    </>
  );
}
