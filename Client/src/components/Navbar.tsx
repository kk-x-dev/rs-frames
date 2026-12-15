import { useState } from "react";
import { NavLink } from "react-router";
import {
    HiOutlineMenu,
    HiOutlineX,
} from "react-icons/hi";
import { FaSearch } from "react-icons/fa";
import { NavigationItems } from "../types/NavigationItems";

const headerItems = NavigationItems.filter((item) => item.showInHeader)

export const Navbar = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const closeMenu = () => setIsMobileMenuOpen(false);

    return (
        <header className="sticky top-0 z-50 bg-base-200/50 shadow-sm mx-auto w-full px-4 sm:px-6 lg:px-8">
            <div className="navbar mx-auto max-w-7xl p-0">
                {/* Brand / Logo */}
                <div className="flex-1">
                    <NavLink
                        to="/"
                        onClick={closeMenu}
                        className="inline-flex items-center"
                    >
                        <img
                            src="/logo.png"
                            alt="Riddhi Siddhi Frames"
                            className="h-18 w-auto object-contain"
                        />
                    </NavLink>
                </div>

                {/* Desktop Navigation (Hidden on mobile) */}
                <nav className="hidden md:flex">
                    <ul className="menu menu-horizontal gap-2 px-1">
                        {headerItems.map((item) => (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    end={item.path === "/"}
                                    className={({ isActive }) =>
                                        `flex items-center gap-2 font-medium transition-colors ${isActive
                                            ? "bg-primary text-primary-content"
                                            : "text-base-content hover:bg-base-200"
                                        }`
                                    }
                                >
                                    {/* {item.icon} */}
                                    <span>{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div>
                    <NavLink to={'/all-frames'}>
                        <button className="flex items-center justify-center gap-1 font-medium btn hover:bg-base-200">
                            <FaSearch className="text-lg" />
                            <span className="hidden sm:flex">Search Frames</span>
                        </button>
                    </NavLink>
                </div>

                {/* Mobile Hamburger Button (Visible only on mobile) */}
                <div className="flex-none md:hidden ml-2">
                    <button
                        type="button"
                        onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                        className="btn btn-ghost btn-square text-base-content"
                        aria-label="Toggle navigation menu"
                        aria-expanded={isMobileMenuOpen}
                    >
                        {isMobileMenuOpen ? (
                            <HiOutlineX className="h-6 w-6" />
                        ) : (
                            <HiOutlineMenu className="h-6 w-6" />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile Dropdown Menu */}
            {isMobileMenuOpen && (
                <nav className="border-t border-base-200 bg-base-100 px-4 py-3 shadow-md md:hidden">
                    <ul className="menu menu-vertical w-full gap-1">
                        {headerItems.map((item) => (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    end={item.path === "/"}
                                    onClick={closeMenu}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium transition-colors ${isActive
                                            ? "bg-primary text-primary-content"
                                            : "text-base-content hover:bg-base-200"
                                        }`
                                    }
                                >
                                    {/* {item.icon} */}
                                    <span>{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}
        </header>
    );
}
export default Navbar