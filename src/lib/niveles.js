export const NIVELES = [
  { valor: "inicial", label: "Inicial", color: "bg-nivel-inicial" },
  { valor: "kinder", label: "Kinder", color: "bg-nivel-kinder" },
  { valor: "primaria", label: "Primaria", color: "bg-nivel-primaria" },
  { valor: "secundaria", label: "Secundaria", color: "bg-nivel-secundaria" },
];

export function nivelInfo(valor) {
  return NIVELES.find((n) => n.valor === valor) ?? NIVELES[0];
}

export function formatoMoneda(valor) {
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(
    Number(valor || 0)
  );
}

export const ESTADOS_PEDIDO = {
  pendiente: { label: "Pendiente", color: "bg-amber-100 text-amber-800" },
  pagado: { label: "Pagado", color: "bg-blue-100 text-blue-800" },
  enviado: { label: "Enviado", color: "bg-nivel-primaria/20 text-nivel-primaria" },
  entregado: { label: "Entregado", color: "bg-emerald-100 text-emerald-800" },
  cancelado: { label: "Cancelado", color: "bg-red-100 text-red-800" },
};
