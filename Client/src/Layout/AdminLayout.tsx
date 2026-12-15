
import { NavLink, Outlet, useLocation } from "react-router";


export default function AdminLayout() {
  const { pathname } = useLocation();
  const isAdminHome = pathname === '/admin' || pathname === '/admin/';

  return (
    <div className="min-h-screen bg-base-200">
      {/* Simple Admin Top Bar */}
      <header className="navbar bg-base-100 shadow-sm px-4 sticky top-0 z-50 mx-auto w-full">
        <div className="flex-1">
          {/* Clicking the title always takes you back to /admin */}
          <NavLink to="/admin" className="font-bold text-lg hover:opacity-80">
            Admin Panel
          </NavLink>
        </div>

        {/* Show quick-switch links only when inside a subpage */}
        {!isAdminHome && (
          <nav className="flex gap-2">
            <NavLink
              to="/admin/collection"
              className={({ isActive }) =>
                `btn btn-sm ${isActive ? 'btn-primary' : 'btn-ghost'}`
              }
            >
              Collection
            </NavLink>
            <NavLink
              to="/admin/manage-items"
              className={({ isActive }) =>
                `btn btn-sm ${isActive ? 'btn-primary' : 'btn-ghost'}`
              }
            >
              Add Frames
            </NavLink>
          </nav>
        )}
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto p-4 my-4 bg-base-100 rounded-box shadow-sm">
        <Outlet />
      </main>
    </div>
  );
}
