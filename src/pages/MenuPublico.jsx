import { useEffect, useState, useMemo } from "react";
import { supabase } from "../supabase";

export default function MenuPublico() {
  const [productos, setProductos] = useState([]);
  const [ingredientesPorProducto, setIngredientesPorProducto] = useState({});
  const [calorias, setCalorias] = useState({});
  const [search, setSearch] = useState("");
  const [carrito, setCarrito] = useState([]);

  const fetchData = async () => {
    const { data: prod, error: errProd } = await supabase
      .from("productos")
      .select("*")
      .order("id");
    if (!errProd) setProductos(prod || []);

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
    if (!errCal) {
      const mCal = {};
      (cal || []).forEach((c) => (mCal[c.producto_id] = c.total_calorias));
      setCalorias(mCal);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const productosFiltrados = useMemo(() => {
    const q = search.toLowerCase();
    return productos.filter((p) => p.nombre.toLowerCase().includes(q));
  }, [productos, search]);

  const addToCart = (producto) => {
    setCarrito((actual) => {
      const existe = actual.find((item) => item.id === producto.id);
      if (existe) {
        return actual.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [
        ...actual,
        {
          id: producto.id,
          nombre: producto.nombre,
          precio: Number(producto.precio_publico) || 0,
          cantidad: 1,
        },
      ];
    });
  };

  const cambiarCantidad = (id, delta) => {
    setCarrito((actual) =>
      actual
        .map((item) =>
          item.id === id ? { ...item, cantidad: item.cantidad + delta } : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const total = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  return (
    <div className="space-y-5">
      {/* Encabezado tipo landing */}
      <div className="bg-gradient-to-r from-frosty-cream via-white to-frosty-blue/70 rounded-2xl shadow-soft p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Menú digital FrostyLab
          </h1>
          <p className="text-slate-600 text-sm mt-1 max-w-lg">
            Explora nuestras copas y malteadas, combina sabores y arma tu pedido
            perfecto. Este menú está pensado para los clientes en mostrador.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <input
            type="text"
            placeholder="Buscar sabor o producto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-slate-200 rounded-full px-4 py-2 text-sm bg-white shadow-soft/40 min-w-[230px] focus:outline-none focus:ring-2 focus:ring-frosty-pink/70"
          />
          <p className="text-[11px] text-slate-500">
            {productosFiltrados.length} productos encontrados
          </p>
        </div>
      </div>

      {/* Layout menú + carrito */}
      <div className="grid lg:grid-cols-[3fr,2fr] gap-4">
        {/* Menú de productos */}
        <div className="bg-white rounded-2xl shadow-soft p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-700">
              Menú de copas y malteadas
            </h2>
            <div className="flex gap-2 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                ● En stock
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100">
                ● Poco
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-100">
                ● Agotado
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {productosFiltrados.map((p) => {
              const ings = ingredientesPorProducto[p.id] || [];
              let estado = "En stock";
              let badgeColor =
                "bg-emerald-50 text-emerald-700 border border-emerald-100";

              const minInv = ings.length
                ? Math.min(...ings.map((i) => i.inventario))
                : null;

              if (minInv === 0) {
                estado = "Agotado";
                badgeColor = "bg-rose-50 text-rose-700 border border-rose-100";
              } else if (minInv != null && minInv < 3) {
                estado = "Poco inventario";
                badgeColor =
                  "bg-amber-50 text-amber-700 border border-amber-100";
              }

              return (
                <div
                  key={p.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/80 hover:bg-white hover:shadow-soft transition flex flex-col overflow-hidden"
                >
                  {/* Imagen simulada */}
                  <div className="h-28 bg-gradient-to-br from-frosty-pink/70 via-frosty-cream to-frosty-blue/70 flex items-center justify-center text-4xl">
                    🍨
                  </div>
                  <div className="p-3 flex flex-col gap-2 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold leading-snug">
                          {p.nombre}
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {p.tipo === "copa" ? "Copa" : "Malteada"} •{" "}
                          {calorias[p.id] != null
                            ? `${calorias[p.id]} kcal`
                            : "Calorías: N/A"}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-frosty-chocolate">
                        ${p.precio_publico}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span
                        className={
                          "inline-flex px-2 py-0.5 rounded-full " + badgeColor
                        }
                      >
                        {estado}
                      </span>
                      <span className="text-slate-500">
                        {ings.length} ingredientes
                      </span>
                    </div>

                    <button
                      onClick={() => addToCart(p)}
                      disabled={estado === "Agotado"}
                      className="mt-1 w-full bg-slate-900 text-white py-1.5 rounded-xl text-xs font-semibold shadow-soft hover:bg-slate-800 disabled:opacity-50"
                    >
                      {estado === "Agotado"
                        ? "Producto agotado"
                        : "Añadir al pedido"}
                    </button>
                  </div>
                </div>
              );
            })}

            {productosFiltrados.length === 0 && (
              <p className="col-span-full text-center text-slate-400 text-sm py-4">
                No se encontraron productos para “{search}”.
              </p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-soft p-4 flex flex-col">
          <h2 className="text-sm font-semibold text-slate-700 mb-3">
            Resumen del pedido
          </h2>

          {carrito.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-10">
              Aún no has añadido productos. Selecciona una copa o malteada del
              menú para empezar.
            </p>
          ) : (
            <>
              <div className="space-y-2 flex-1 overflow-auto max-h-72">
                {carrito.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between border border-slate-100 rounded-xl px-3 py-2 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-700">
                        {item.nombre}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        ${item.precio} c/u
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => cambiarCantidad(item.id, -1)}
                        className="h-6 w-6 rounded-full border border-slate-300 flex items-center justify-center text-xs"
                      >
                        −
                      </button>
                      <span className="text-sm font-semibold">
                        {item.cantidad}
                      </span>
                      <button
                        onClick={() => cambiarCantidad(item.id, 1)}
                        className="h-6 w-6 rounded-full border border-slate-300 flex items-center justify-center text-xs"
                      >
                        +
                      </button>
                      <div className="w-16 text-right text-sm font-semibold">
                        ${(item.precio * item.cantidad).toFixed(0)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-200 mt-4 pt-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-semibold">${total.toFixed(0)}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Impuestos estimados (0%)</span>
                  <span>$0</span>
                </div>
                <div className="flex items-center justify-between text-sm font-extrabold mt-1">
                  <span>Total a pagar</span>
                  <span>${total.toFixed(0)}</span>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-3 text-[11px]">
                  <button className="py-2 rounded-xl bg-emerald-50 text-emerald-700 font-semibold border border-emerald-100">
                    Efectivo
                  </button>
                  <button className="py-2 rounded-xl bg-slate-900 text-white font-semibold">
                    Tarjeta
                  </button>
                  <button className="py-2 rounded-xl bg-frosty-blue text-slate-800 font-semibold border border-slate-200">
                    Otros
                  </button>
                </div>

                <button className="mt-2 w-full bg-frosty-pink text-slate-900 py-2.5 rounded-xl text-sm font-bold shadow-soft hover:brightness-105">
                  Confirmar pedido
                </button>
                <button
                  className="w-full text-[11px] text-slate-500 mt-1 underline"
                  onClick={() => setCarrito([])}
                >
                  Vaciar pedido
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
