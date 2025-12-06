import { useEffect, useState, useMemo } from "react";
import { supabase } from "../supabase";
import { useAuth } from "../context/AuthContext.jsx";

export default function Productos() {
  const { user } = useAuth();
  const [productos, setProductos] = useState([]);
  const [calorias, setCalorias] = useState({});
  const [costos, setCostos] = useState({});
  const [rentabilidades, setRentabilidades] = useState({});
  const [ingredientesPorProducto, setIngredientesPorProducto] = useState({});
  const [loadingVenta, setLoadingVenta] = useState(null);
  const [search, setSearch] = useState("");

  const fetchData = async () => {
    const { data: prod, error: errProd } = await supabase
      .from("productos")
      .select("*")
      .order("id");
    if (errProd) {
      console.error(errProd);
      return;
    }
    setProductos(prod || []);

    const { data: rels, error: errRel } = await supabase
      .from("producto_ingrediente")
      .select("producto_id, ingredientes(*)");
    if (!errRel) {
      const mapaIng = {};
      (rels || []).forEach((r) => {
        if (!mapaIng[r.producto_id]) mapaIng[r.producto_id] = [];
        if (r.ingredientes) mapaIng[r.producto_id].push(r.ingredientes);
      });
      setIngredientesPorProducto(mapaIng);
    }

    const { data: cal, error: errCal } = await supabase
      .from("v_calorias_producto")
      .select("*");
    const { data: cos, error: errCos } = await supabase
      .from("v_costo_producto")
      .select("*");
    const { data: ren, error: errRen } = await supabase
      .from("v_rentabilidad_producto")
      .select("*");

    if (!errCal) {
      const mCal = {};
      (cal || []).forEach((c) => (mCal[c.producto_id] = c.total_calorias));
      setCalorias(mCal);
    }
    if (!errCos) {
      const mCos = {};
      (cos || []).forEach((c) => (mCos[c.producto_id] = c.costo));
      setCostos(mCos);
    }
    if (!errRen) {
      const mRen = {};
      (ren || []).forEach((r) => (mRen[r.producto_id] = r.rentabilidad));
      setRentabilidades(mRen);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const puedeVerRentabilidad = user && user.rol === "admin";
  const puedeVerCosto =
    user && (user.rol === "admin" || user.rol === "empleado");
  const puedeVender = !!user;

  const venderProducto = async (producto) => {
    if (!user) {
      alert("Debes iniciar sesión para vender.");
      return;
    }

    setLoadingVenta(producto.id);

    const { data: rels, error } = await supabase
      .from("producto_ingrediente")
      .select("ingrediente_id, ingredientes(inventario)")
      .eq("producto_id", producto.id);

    if (error) {
      console.error(error);
      alert("Error al consultar ingredientes.");
      setLoadingVenta(null);
      return;
    }

    for (const r of rels) {
      if (!r.ingredientes || r.ingredientes.inventario <= 0) {
        alert("No hay inventario suficiente para este producto.");
        setLoadingVenta(null);
        return;
      }
    }

    for (const r of rels) {
      await supabase
        .from("ingredientes")
        .update({ inventario: r.ingredientes.inventario - 1 })
        .eq("id", r.ingrediente_id);
    }

    await supabase.from("ventas").insert({
      producto_id: producto.id,
      user_id: user.id,
      cantidad: 1,
      total: producto.precio_publico,
    });

    setLoadingVenta(null);
    fetchData();
  };

  const productosFiltrados = useMemo(() => {
    const q = search.toLowerCase();
    return productos.filter((p) => p.nombre.toLowerCase().includes(q));
  }, [productos, search]);

  const resumen = useMemo(() => {
    const num = productos.length;
    let mejor = null;
    let mejorRent = -Infinity;

    productos.forEach((p) => {
      const r = rentabilidades[p.id];
      if (r != null && r > mejorRent) {
        mejorRent = r;
        mejor = p;
      }
    });

    const promedioRent =
      productos.length > 0
        ? (
            productos.reduce((acc, p) => acc + (rentabilidades[p.id] || 0), 0) /
            productos.length
          ).toFixed(0)
        : 0;

    return { num, mejor, mejorRent, promedioRent };
  }, [productos, rentabilidades]);

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Menú de FrostyLab
          </h1>
          <p className="text-slate-500 text-sm">
            Visualiza las copas y malteadas, su costo, calorías y rentabilidad.
            Usa el botón “Vender” como punto de venta.
          </p>
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Buscar producto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white shadow-soft/30 min-w-[220px] focus:outline-none focus:ring-2 focus:ring-frosty-pink/70"
          />
        </div>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl shadow-soft p-4">
          <p className="text-xs text-slate-500">Productos en el menú</p>
          <p className="text-2xl font-extrabold mt-1">{resumen.num}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Copas y malteadas registradas.
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-soft p-4">
          <p className="text-xs text-slate-500">Rentabilidad promedio</p>
          <p className="text-2xl font-extrabold mt-1">
            {puedeVerRentabilidad ? `$${resumen.promedioRent}` : "—"}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Disponible solo para administradores.
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-soft p-4">
          <p className="text-xs text-slate-500">Producto más rentable</p>
          <p className="text-sm font-semibold mt-1">
            {puedeVerRentabilidad && resumen.mejor
              ? resumen.mejor.nombre
              : "No disponible"}
          </p>
          {puedeVerRentabilidad && resumen.mejor && (
            <p className="text-xs text-emerald-700 mt-1">
              Rentabilidad: ${resumen.mejorRent.toFixed(0)}
            </p>
          )}
        </div>
      </div>

      {/* Grid de productos */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {productosFiltrados.map((p) => {
          const ings = ingredientesPorProducto[p.id] || [];
          return (
            <div
              key={p.id}
              className="bg-white rounded-2xl shadow-soft p-4 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold">
                    {p.nombre}
                    <span className="ml-2 text-[11px] text-slate-500 uppercase">
                      {p.tipo === "copa" ? "Copa" : "Malteada"}
                    </span>
                  </h2>
                  <p className="text-sm text-frosty-chocolate font-semibold mt-1">
                    ${p.precio_publico}
                    <span className="text-[11px] text-slate-500 ml-1">
                      precio al público
                    </span>
                  </p>
                </div>
                <div className="text-right text-[11px] text-slate-500">
                  {p.tipo === "copa" ? (
                    <>
                      <div>Vaso: {p.vaso || "N/A"}</div>
                      <div>—</div>
                    </>
                  ) : (
                    <div>Volumen: {p.volumen_onzas || "N/A"} oz</div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-50 rounded-xl px-3 py-2">
                  <p className="text-slate-500 text-[11px]">Calorías</p>
                  <p className="font-semibold">
                    {calorias[p.id] != null ? `${calorias[p.id]} kcal` : "—"}
                  </p>
                </div>
                {puedeVerCosto && (
                  <div className="bg-slate-50 rounded-xl px-3 py-2">
                    <p className="text-slate-500 text-[11px]">Costo</p>
                    <p className="font-semibold">
                      {costos[p.id] != null ? `$${costos[p.id]}` : "—"}
                    </p>
                  </div>
                )}
                {puedeVerRentabilidad && (
                  <div className="bg-frosty-mint/60 rounded-xl px-3 py-2 col-span-2">
                    <p className="text-slate-600 text-[11px]">
                      Rentabilidad estimada
                    </p>
                    <p className="font-semibold">
                      {rentabilidades[p.id] != null
                        ? `$${rentabilidades[p.id]}`
                        : "—"}
                    </p>
                  </div>
                )}
              </div>

              <div className="text-[11px]">
                <p className="font-semibold text-slate-600 mb-1">
                  Ingredientes
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ings.length === 0 && (
                    <span className="text-slate-400">
                      Sin ingredientes asociados.
                    </span>
                  )}
                  {ings.map((ing) => {
                    let estado = "En stock";
                    let color =
                      "bg-emerald-50 text-emerald-700 border border-emerald-100";
                    if (ing.inventario === 0) {
                      estado = "Agotado";
                      color = "bg-rose-50 text-rose-700 border border-rose-100";
                    } else if (ing.inventario < 3) {
                      estado = "Poco stock";
                      color =
                        "bg-amber-50 text-amber-700 border border-amber-100";
                    }
                    return (
                      <span
                        key={ing.id}
                        className={
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] " +
                          color
                        }
                      >
                        {ing.nombre}
                        <span className="opacity-70">• {estado}</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              {puedeVender && (
                <button
                  onClick={() => venderProducto(p)}
                  disabled={loadingVenta === p.id}
                  className="mt-1 w-full bg-slate-900 text-white py-2 rounded-xl text-xs font-semibold shadow-soft hover:bg-slate-800 disabled:opacity-60"
                >
                  {loadingVenta === p.id
                    ? "Procesando venta..."
                    : "Vender este producto"}
                </button>
              )}
            </div>
          );
        })}

        {productosFiltrados.length === 0 && (
          <p className="text-center text-slate-400 text-sm col-span-full">
            No se encontraron productos para “{search}”.
          </p>
        )}
      </div>
    </div>
  );
}
