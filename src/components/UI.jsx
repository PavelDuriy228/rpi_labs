import { useEffect, useRef } from "react";

/** index: порядок фотографий из task.md; первые пять — верхний ряд. */
export function Portrait({ teacher, className = "" }) {
  const col = teacher.portrait % 5;
  const row = Math.floor(teacher.portrait / 5);
  return (
    <div
      className={`portrait ${className}`}
      role="img"
      aria-label={`Фотография: ${teacher.name}`}
    >
      <img
        src="/assets/teachers.png"
        alt=""
        aria-hidden="true"
        loading="lazy"
        style={{ transform: `translate(${-20 * col}%, ${-50 * row}%)` }}
      />
    </div>
  );
}

export function SectionHeading({ label, title, children }) {
  return (
    <div className="section-heading">
      <div>
        {label && <p className="eyebrow">{label}</p>}
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}

export function EmptyState({ title = "Ничего не найдено", children, onReset }) {
  return (
    <div className="empty-state">
      <h2>{title}</h2>
      <p>{children}</p>
      {onReset && (
        <button className="button secondary" onClick={onReset}>
          Сбросить фильтры
        </button>
      )}
    </div>
  );
}

export function Dialog({ title, children, onClose }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const dialog = ref.current;
    const previousFocus = document.activeElement;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
        previousFocus.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        closeRef.current();
      }}
      onClick={(e) => {
        if (e.target === ref.current) closeRef.current();
      }}
    >
      <div className="dialog-content">
        <div className="dialog-heading">
          <h2 id="dialog-title">{title}</h2>
          <button
            className="close-button"
            aria-label="Закрыть окно"
            onClick={onClose}
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
