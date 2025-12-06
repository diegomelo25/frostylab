import { useEffect, useState, useMemo } from "react";
import { supabase } from "../supabase";

export default function Ingredientes() {
  const [ingredientes, setIngredientes] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    id: null,
    nombre: "",
    precio: "",
    calorias: "",
    inventario: "",
    es_vegetariano: false,
    es_sano: true,
    tipo: "base",
    sabor: "",
  });

  const fetchIngredientes = async () => {
    const { data, error } = await supabase
      .from("ingredientes")
      .select("*")
      .order("id", { ascending: true });
    if (!error) setIngredientes(data);
  };

  useEffect(() => {
    fetchIngredientes();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({
      ...f,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      nombre: form.nombre,
      precio: Number(form.precio),
      calorias: Number(form.calorias),
      inventario: Number(form.inventario),
      es_vegetariano: form.es_vegetariano,
      es_sano: form.es_sano,
      tipo: form.tipo,
      sabor: form.sabor || null,
    };

    if (form.id) {
      await supabase.from("ingredientes").update(payload).eq("id", form.id);
    } else {
      await supabase.from("ingredientes").insert(payload);
    }

    setForm({
      id: null,
      nombre: "",
      precio: "",
      calorias: "",
      inventario: "",
      es_vegetariano: false,
      es_sano: true,
      tipo: "base",
      sabor: "",
    });

    fetchIngredientes();
  };

  const handleEdit = (ing) => {
    setForm({
      id: ing.id,
      nombre: ing.nombre,
      precio: ing.precio,
      calorias: ing.calorias,
      inventario: ing.inventario,
      es_vegetariano: ing.es_vegetariano,
      es_sano: ing.es_sano,
      tipo: ing.tipo,
      sabor: ing.sabor || "",
    });
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Eliminar ingrediente?")) return;
    await supabase.from("ingredientes").delete().eq("id", id);
    fetchIngredientes();
  };

  // 🔹 Reabastecer +10 unidades
  const handleReabastecer = async (ing) => {
    const nuevoInventario = (ing.inventario || 0) + 10;
    await supabase
      .from("ingredientes")
      .update({ inventario: nuevoInventario })
      .eq("id", ing.id);
    fetchIngredientes();
  };

  // 🔹 Renovar: poner inventario en 0 (solo complementos)
  const handleRenovar = async (ing) => {
    if (ing.tipo !== "complemento") {
      alert(
        "La operación de renovar inventario aplica solo para ingredientes de tipo 'complemento'."
      );
      return;
    }
    if (!confirm("¿Poner el inventario de este complemento en 0?")) return;

    await supabase
      .from("ingredientes")
      .update({ inventario: 0 })
      .eq("id", ing.id);
    fetchIngredientes();
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return ingredientes.filter(
      (ing) =>
        ing.nombre.toLowerCase().includes(q) ||
        (ing.sabor || "").toLowerCase().includes(q)
    );
  }, [ingredientes, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Gestión de ingredientes
          </h1>
          <p className="text-slate-500 text-sm">
            Administra bases, complementos, inventario y operaciones especiales
            de reabastecimiento/renovación.
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Buscar ingredientes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white shadow-soft/30 min-w-[220px] focus:outline-none focus:ring-2 focus:ring-frosty-pink/70"
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-[2fr,3fr] gap-4">
        {/* Formulario */}
        <div className="bg-white rounded-2xl shadow-soft p-4">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">
            {form.id ? "Editar ingrediente" : "Nuevo ingrediente"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3 text-sm">
            <input
              className="border border-slate-200 rounded-xl w-full px-3 py-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-frosty-pink/70"
              placeholder="Nombre"
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                className="border border-slate-200 rounded-xl w-full px-3 py-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-frosty-pink/70"
                placeholder="Precio"
                name="precio"
                type="number"
                value={form.precio}
                onChange={handleChange}
                required
              />
              <input
                className="border border-slate-200 rounded-xl w-full px-3 py-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-frosty-pink/70"
                placeholder="Calorías"
                name="calorias"
                type="number"
                value={form.calorias}
                onChange={handleChange}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                className="border border-slate-200 rounded-xl w-full px-3 py-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-frosty-pink/70"
                placeholder="Inventario"
                name="inventario"
                type="number"
                value={form.inventario}
                onChange={handleChange}
                required
              />
              <select
                name="tipo"
                value={form.tipo}
                onChange={handleChange}
                className="border border-slate-200 rounded-xl w-full px-3 py-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-frosty-pink/70"
              >
                <option value="base">Base</option>
                <option value="complemento">Complemento</option>
              </select>
            </div>
            <input
              className="border border-slate-200 rounded-xl w-full px-3 py-2 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-frosty-pink/70"
              placeholder="Sabor (opcional)"
              name="sabor"
              value={form.sabor}
              onChange={handleChange}
            />
            <div className="flex gap-4 text-xs text-slate-600">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="es_vegetariano"
                  checked={form.es_vegetariano}
                  onChange={handleChange}
                />
                Vegetariano
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="es_sano"
                  checked={form.es_sano}
                  onChange={handleChange}
                />
                Sano
              </label>
            </div>
            <button
              type="submit"
              className="w-full mt-2 bg-slate-900 text-white py-2 rounded-xl text-sm font-semibold shadow-soft hover:bg-slate-800"
            >
              {form.id ? "Actualizar ingrediente" : "Añadir ingrediente"}
            </button>
          </form>
        </div>

        {/* Tabla */}
        <div className="bg-white rounded-2xl shadow-soft p-4 overflow-x-auto">
          <table className="w-full text-xs md:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left py-2 px-2">Nombre</th>
                <th className="text-left py-2 px-2">Tipo</th>
                <th className="text-left py-2 px-2">Precio</th>
                <th className="text-left py-2 px-2">Calorías</th>
                <th className="text-left py-2 px-2">Inventario</th>
                <th className="text-left py-2 px-2">Veg.</th>
                <th className="text-left py-2 px-2">Sano</th>
                <th className="text-right py-2 px-2">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ing) => (
                <tr
                  key={ing.id}
                  className="border-b border-slate-100 hover:bg-frosty-blue/20"
                >
                  <td className="py-1.5 px-2">{ing.nombre}</td>
                  <td className="py-1.5 px-2 capitalize">{ing.tipo}</td>
                  <td className="py-1.5 px-2">${ing.precio}</td>
                  <td className="py-1.5 px-2">{ing.calorias}</td>
                  <td className="py-1.5 px-2">{ing.inventario}</td>
                  <td className="py-1.5 px-2">
                    <span
                      className={
                        "inline-flex px-2 py-0.5 rounded-full text-[11px] " +
                        (ing.es_vegetariano
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500")
                      }
                    >
                      {ing.es_vegetariano ? "Sí" : "No"}
                    </span>
                  </td>
                  <td className="py-1.5 px-2">
                    <span
                      className={
                        "inline-flex px-2 py-0.5 rounded-full text-[11px] " +
                        (ing.es_sano
                          ? "bg-frosty-mint text-emerald-800"
                          : "bg-amber-50 text-amber-700")
                      }
                    >
                      {ing.es_sano ? "Sí" : "No"}
                    </span>
                  </td>
                  <td className="py-1.5 px-2 text-right space-y-1">
                    <div className="space-x-2">
                      <button
                        onClick={() => handleEdit(ing)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(ing.id)}
                        className="text-xs text-rose-600 hover:underline"
                      >
                        Eliminar
                      </button>
                    </div>
                    <div className="flex flex-wrap justify-end gap-1 mt-1">
                      <button
                        onClick={() => handleReabastecer(ing)}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100"
                      >
                        Reabastecer +10
                      </button>
                      <button
                        onClick={() => handleRenovar(ing)}
                        className={
                          "text-[10px] px-2 py-0.5 rounded-full border " +
                          (ing.tipo === "complemento"
                            ? "bg-amber-50 text-amber-700 border-amber-100"
                            : "bg-slate-100 text-slate-400 border-slate-200")
                        }
                      >
                        Renovar (0)
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="py-4 text-center text-slate-400 text-sm"
                  >
                    No se encontraron ingredientes para “{search}”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
