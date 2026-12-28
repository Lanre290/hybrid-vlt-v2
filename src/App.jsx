import { useCallback, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import PortfolioGallery from "./components/PortfolioGallery.jsx";
import ProjectModal from "./components/ProjectModal.jsx";
import BookingForm from "./components/BookingForm.jsx";
import Rv from "./components/Reveal.jsx";
import Hero from "./sections/Hero.jsx";
import Services from "./sections/Services.jsx";
import About from "./sections/About.jsx";
import Contact from "./sections/Contact.jsx";

export default function App() {
  const [project, setProject] = useState(null);
  const [preset, setPreset] = useState(null);
  const close = useCallback(() => setProject(null), []);

  // Every "Book" button calls this: optional service id, then scroll to the form.
  const book = useCallback((serviceId) => {
    if (serviceId) setPreset({ id: serviceId, n: Date.now() });
    setProject(null);
    setTimeout(() => document.getElementById("booking")?.scrollIntoView(), 60);
  }, []);

  return (
    <>
      <Navbar onBook={book} />
      <main>
        <Hero onBook={book} />
        <section id="work" className="sec">
          <Rv><h2 className="h2">Selected <em>work</em></h2></Rv>
          <PortfolioGallery onOpen={setProject} />
        </section>
        <Services onBook={book} />
        <About />
        <section id="booking" className="sec booking">
          <Rv>
            <h2 className="h2">Book a shoot</h2>
            <p className="lead">Tell us about your project in six short steps. This sends an enquiry, not a confirmed booking.</p>
          </Rv>
          <BookingForm preset={preset} />
        </section>
        <Contact onBook={book} />
      </main>
      <Footer />
      {project && <ProjectModal project={project} onClose={close} onBook={book} />}
    </>
  );
}
