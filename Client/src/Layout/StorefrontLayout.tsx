import { Outlet } from "react-router";
import Navbar from "../components/Navbar";
import { Footer } from "../components/Footer";

export const StorefrontLayout= ()=> {
  return (
    <div className="px-2">
      <Navbar />
      <main className="max-w-7xl bg-base-100 mx-auto">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
export default StorefrontLayout