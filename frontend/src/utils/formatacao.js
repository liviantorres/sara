// Números no padrão brasileiro: vírgula decimal (6,53) e ponto de milhar (1.690).
export function formatarNumero(valor, casas = 0) {
    const n = Number(valor);
    if (!Number.isFinite(n)) return "—";
    return n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

export function formatarPercentual(valor, casas = 1) {
    return `${formatarNumero(valor, casas)}%`;
}
