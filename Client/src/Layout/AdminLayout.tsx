import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import { NavLink, Outlet, useLocation } from "react-router";

type AdminSession = {
  username: string;
  role: "admin";
};

const apiBaseUrl = import.meta.env.VITE_DEVELOPEMENT === "local"
  ? "http://localhost:5000/api"
  : import.meta.env.VITE_API_BASE_URL;

export default function AdminLayout() {
  const { pathname } = useLocation();
  const isAdminHome = pathname === '/admin' || pathname === '/admin/';
  const [admin, setAdmin] = useState<AdminSession | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    axios.get(`${apiBaseUrl}/admin/session`)
      .then(({ data }) => {
        setAdmin(data.admin);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          setStatus("ready");
          return;
        }
        setErrorMessage("Could not verify the admin session. Check the server connection and try again.");
        setStatus("error");
      });
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    try {
      const { data } = await axios.post(`${apiBaseUrl}/admin/login`, { username, password });
      setAdmin(data.data.admin);
      setPassword("");
    } catch {
      setErrorMessage("Login failed. Check your username and password.");
    }
  }

  async function handleLogout() {
    try {
      await axios.post(`${apiBaseUrl}/admin/logout`);
      setAdmin(null);
    } catch {
      setErrorMessage("Could not log out. Please check the server connection and try again.");
    }
  }

  if (status === "loading") {
    return <main className="flex min-h-screen items-center justify-center">Checking admin session...</main>;
  }

  if (status === "error") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p role="alert">{errorMessage}</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}>Retry</button>
      </main>
    );
  }

  if (!admin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-base-200 p-4">
        <form className="card w-full max-w-sm bg-base-100 p-6 shadow-xl" onSubmit={handleLogin}>
          <h1 className="mb-4 text-2xl font-bold">Admin sign in</h1>
          <label className="form-control mb-3">
            <span className="label-text mb-1">Username</span>
            <input
              className="input input-bordered"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </label>
          <label className="form-control mb-4">
            <span className="label-text mb-1">Password</span>
            <input
              className="input input-bordered"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {errorMessage && <p className="mb-3 text-error" role="alert">{errorMessage}</p>}
          <button className="btn btn-primary" type="submit">Sign in</button>
        </form>
      </main>
    );
  }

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
        <button className="btn btn-sm btn-ghost" onClick={handleLogout}>Sign out</button>
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto p-4 my-4 bg-base-100 rounded-box shadow-sm">
        {errorMessage && <p className="mb-4 text-error" role="alert">{errorMessage}</p>}
        <Outlet />
      </main>
    </div>
  );
}
