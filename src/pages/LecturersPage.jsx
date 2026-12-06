import Catalog from "./Catalog.jsx";

export default function LecturersPage({ favorites, onFavorite, onBook }) {
  return (
    <Catalog favorites={favorites} onFavorite={onFavorite} onBook={onBook} />
  );
}
