import { useEffect, useState, useMemo } from "react";
import { supabase } from "../supabase";

export default function Ventas() {
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVentas = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("ventas")
      .select("id, fecha, cantidad, total, producto_id, productos(nombre)")
      .order("fecha", { ascending: false });

    if (error) {
      console.error(error);
      setVentas([]);
    } else {
      setVentas(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchVentas();
  }, []);

  const hoy = new Date();
  const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

  const {
    ventasHoy,
    totalVentasHoy,
    cantidadVentasHoy,
    totalGeneral,
    totalTransacciones,
  } = useMemo(() => {
    const hoyFiltradas = ventas.filter((v) => {
      if (!v.fecha) return false;
      const fechaVenta = new Date(v.fecha);
      return fechaVenta >= inicioHoy;
    });

    const totalHoy = hoyFiltradas.reduce(
      (acc, v) => acc + (Number(v.total) || 0),
      0
    );
    const cantHoy = hoyFiltradas.reduce(
      (acc, v) => acc + (Number(v.cantidad) || 0),
      0
    );

    const totalGen = ventas.reduce((acc, v) => acc + (Number(v.total) || 0), 0);

    return {
      ventasHoy: hoyFiltradas,
      totalVentasHoy: totalHoy,
      cantidadVentasHoy: cantHoy,
      totalGeneral: totalGen,
      totalTransacciones: ventas.length,
    };
  }, [ventas, inicioHoy]);

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Reporte de ventas
          </h1>
          <p className="text-slate-500 text-sm">
            Visualiza las ventas registradas en FrostyLab y el resumen del día.
          </p>
        </div>
        <button
          onClick={fetchVentas}
          className="self-start px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-soft hover:bg-slate-800"
        >
          Actualizar datos
        </button>
      </div>

      {/* Resumen */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-soft p-4">
          <p className="text-xs text-slate-500">Ventas del día</p>
          <p className="text-2xl font-extrabold mt-1">{cantidadVentasHoy}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Transacciones realizadas hoy.
          </p>
        </div>
        <div className="bg-emerald-50 rounded-2xl shadow-soft p-4">
          <p className="text-xs text-emerald-700">Total del día</p>
          <p className="text-2xl font-extrabold mt-1 text-emerald-800">
            ${totalVentasHoy.toFixed(0)}
          </p>
          <p className="text-[11px] text-emerald-700/80 mt-1">
            Ingresos generados hoy.
          </p>
        </div>
        <div className="bg-white rounded-2xl shadow-soft p-4">
          <p className="text-xs text-slate-500">Ventas históricas</p>
          <p className="text-2xl font-extrabold mt-1">{totalTransacciones}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Total de registros en la base de datos.
          </p>
        </div>
        <div className="bg-frosty-mint/70 rounded-2xl shadow-soft p-4">
          <p className="text-xs text-slate-600">Total histórico acumulado</p>
          <p className="text-2xl font-extrabold mt-1 text-slate-800">
            ${totalGeneral.toFixed(0)}
          </p>
          <p className="text-[11px] text-slate-600 mt-1">
            Suma de todas las ventas registradas.
          </p>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl shadow-soft p-4">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">
          Historial de ventas
        </h2>

        {loading ? (
          <p className="text-center text-slate-500 text-sm py-6">
            Cargando ventas...
          </p>
        ) : ventas.length === 0 ? (
          <p className="text-center text-slate-500 text-sm py-6">
            Aún no hay ventas registradas.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs md:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="text-left py-2 px-2">Fecha</th>
                  <th className="text-left py-2 px-2">Producto</th>
                  <th className="text-left py-2 px-2">Cantidad</th>
                  <th className="text-left py-2 px-2">Total</th>
                  <th className="text-left py-2 px-2">Hoy</th>
                </tr>
              </thead>
              <tbody>
                {ventas.map((v) => {
                  const esHoy = ventasHoy.some((vh) => vh.id === v.id);
                  return (
                    <tr
                      key={v.id}
                      className="border-b border-slate-100 hover:bg-frosty-blue/20"
                    >
                      <td className="py-1.5 px-2">
                        {v.fecha
                          ? new Date(v.fecha).toLocaleString()
                          : "Sin fecha"}
                      </td>
                      <td className="py-1.5 px-2">
                        {v.productos
                          ? v.productos.nombre
                          : `ID ${v.producto_id}`}
                      </td>
                      <td className="py-1.5 px-2">{v.cantidad}</td>
                      <td className="py-1.5 px-2">${v.total}</td>
                      <td className="py-1.5 px-2">
                        {esHoy && (
                          <span className="inline-flex px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] border border-emerald-100">
                            Hoy
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
