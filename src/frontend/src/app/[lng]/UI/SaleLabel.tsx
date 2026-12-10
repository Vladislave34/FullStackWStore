const SaleLabel = ({ sale }: { sale: string | null }) => {
    if (!sale || Number(sale) === 0) return null;
    return (
        <div
            style={{ background: "var(--sale)" }}
            className="rounded-lg absolute top-2.5 left-2.5 px-2.5 py-1 text-xs font-semibold text-white tabular-nums shadow-xs"
        >
            -{sale}%
        </div>
    );
};

export default SaleLabel;
