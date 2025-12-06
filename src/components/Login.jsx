import { useState } from "react";
import { supabase } from "../supabase";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("correo", correo.trim())
      .eq("password", password.trim())
      .maybeSingle();

    setLoading(false);

    if (error) {
      alert("Error en la consulta:\n" + error.message);
      return;
    }

    if (!data) {
      alert("Correo o contraseña incorrectos");
      return;
    }

    setUser(data);
    navigate("/");
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="bg-white/90 backdrop-blur rounded-2xl shadow-soft p-8 w-full max-w-md">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-frosty-pink to-frosty-blue shadow-soft flex items-center justify-center text-xl">
            🍦
          </div>
          <div>
            <h1 className="font-extrabold text-xl tracking-tight">FrostyLab</h1>
            <p className="text-xs text-slate-500">
              Acceso al panel administrativo
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Correo
            </label>
            <input
              className="border border-slate-200 rounded-xl w-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-frosty-pink/70 focus:border-frosty-pink/70 bg-slate-50"
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
              placeholder="admin@admin.co"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Contraseña
            </label>
            <input
              className="border border-slate-200 rounded-xl w-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-frosty-pink/70 focus:border-frosty-pink/70 bg-slate-50"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-slate-900 text-white py-2.5 rounded-xl text-sm font-semibold shadow-soft hover:bg-slate-800 disabled:opacity-60"
          >
            {loading ? "Ingresando..." : "Entrar a FrostyLab"}
          </button>

          <p className="text-[11px] text-slate-500 mt-2">
            Pruebas: admin@admin.co / admin, empleado@empleado.co / empleado,
            cliente@cliente.co / cliente.
          </p>
        </form>
      </div>
    </div>
  );
}
