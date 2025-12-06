import { Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Login from "./components/Login.jsx";
import Ingredientes from "./pages/Ingredientes.jsx";
import Productos from "./pages/Productos.jsx";
import Ventas from "./pages/Ventas.jsx";
import MenuPublico from "./pages/MenuPublico.jsx";

function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { to: "/menu", label: "Menú digital" },
    { to: "/", label: "Panel productos" },
    { to: "/ingredientes", label: "Inventario", roles: ["admin", "empleado"] },
    { to: "/ventas", label: "Ventas", roles: ["admin", "empleado"] },
  ];

  const canSee = (item) => {
    if (!item.roles) return true;
    if (!user) return false;
    return item.roles.includes(user.rol);
  };

  return (
    <header className="border-b border-slate-200 bg-gradient-to-r from-frosty-cream via-white to-frosty-blue/60 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-frosty-pink to-frosty-blue shadow-soft flex items-center justify-center text-xl">
            🍦
          </div>
          <div>
            <div className="font-extrabold text-lg tracking-tight">
              FrostyLab
            </div>
            <div className="text-xs text-slate-500">
              Panel & menú de la heladería
            </div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.filter(canSee).map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={
                  "pb-1 border-b-2 transition " +
                  (active
                    ? "border-frosty-pink text-slate-900"
                    : "border-transparent text-slate-500 hover:text-slate-800")
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden sm:flex flex-col items-end text-xs">
                <span className="font-semibold text-slate-700">
                  {user.nombre}
                </span>
                <span className="text-slate-500 capitalize">{user.rol}</span>
              </div>
              <div className="h-8 w-8 rounded-full bg-frosty-blue flex items-center justify-center text-sm font-semibold text-slate-700">
                {user.nombre?.[0]?.toUpperCase() || "F"}
              </div>
              <button
                onClick={logout}
                className="hidden sm:inline-flex px-3 py-1.5 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-soft hover:bg-slate-800"
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="px-3 py-1.5 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-soft hover:bg-slate-800"
            >
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.rol)) {
    return (
      <div className="max-w-4xl mx-auto mt-10 bg-white rounded-2xl shadow-soft p-8 text-center">
        <h2 className="text-xl font-bold mb-2">Acceso restringido</h2>
        <p className="text-slate-600 text-sm">
          No tienes permisos para ver esta sección de FrostyLab.
        </p>
      </div>
    );
  }

  return children;
}

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-frosty-cream/70 to-frosty-blue/40">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/menu" element={<MenuPublico />} />
          <Route path="/" element={<Productos />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/ingredientes"
            element={
              <ProtectedRoute roles={["admin", "empleado"]}>
                <Ingredientes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ventas"
            element={
              <ProtectedRoute roles={["admin", "empleado"]}>
                <Ventas />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
