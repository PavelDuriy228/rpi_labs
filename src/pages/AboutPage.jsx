import { About, FAQ } from "./HomePage.jsx";

export default function AboutPage() {
  return (
    <>
      <h1 className="sr-only">О платформе</h1>
      <About standalone />
      <FAQ />
    </>
  );
}
