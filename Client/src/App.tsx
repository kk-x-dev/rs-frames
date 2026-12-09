import { FaHome } from "react-icons/fa";
import { HiOutlineUser } from "react-icons/hi";
import Navbar from "./components/Navbar";
import { Route, Routes } from "react-router";
import { Footer } from "./components/Footer";
import { useScrollToHash } from "./hook/useScrollToHash";
import { HomePage } from "./pages/HomePage";
import { CollectionPage } from "./pages/CollectionPage";
import { OurStoryPage } from "./pages/OurStoryPage";
import { ContactPage } from "./pages/ContactPage";


function App() {
  useScrollToHash();
  return (
    <div className="px-2">
      <Navbar />
      <main className="max-w-7xl bg-base-100 mx-auto">
        <Routes>
          <Route path="/" element={<HomePage/>} />
          <Route path="/collection" element={<CollectionPage/>} />
          <Route path="/all-frames" element={<h1>About Page</h1>} />
          <Route path="/our-story" element={<OurStoryPage/>} />
          <Route path="/contact" element={<ContactPage/>} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
