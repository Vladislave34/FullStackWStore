'use client'

import { useState } from "react";
import Order, { OrderStatus } from "@/models/order/IOrderModel";
import { useT } from "next-i18next/client";

const statusOrder: OrderStatus[] = [
    "Pending",
    "Confirmed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
    "Refunded",
    "Failed",
];

function formatDate(iso: string, lng: string) {
    return new Date(iso).toLocaleDateString(lng === "en" ? "en-US" : "uk-UA", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatPrice(value: number) {
    return new Intl.NumberFormat("uk-UA").format(value) + " ₴";
}

interface OrderRowProps {
    order: Order;
    onStatusChange?: (arg: { id: string; status: string }) => unknown;
    editableStatus?: boolean;
    lng: string;
}

export function OrderRowForStore({ order, onStatusChange, editableStatus = false, lng }: OrderRowProps) {
    const [open, setOpen] = useState(false);
    const [localStatus, setLocalStatus] = useState<OrderStatus>(order.orderStatus);
    const [updating, setUpdating] = useState(false);
    const { t } = useT('order_status');

    const statusMap: Record<OrderStatus, { label: string; dot: string }> = {
        Pending: { label: t('Pending'), dot: "#B4B2A9" },
        Confirmed: { label: t('Confirmed'), dot: "#378ADD" },
        Processing: { label: t('Processing'), dot: "#0C447C" },
        Shipped: { label: t('Shipped'), dot: "#854F0B" },
        Delivered: { label: t('Delivered'), dot: "#0F6E56" },
        Cancelled: { label: t('Cancelled'), dot: "#E24B4A" },
        Refunded: { label: t('Refunded'), dot: "#993C1D" },
        Failed: { label: t('Failed'), dot: "#791F1F" },
    };

    const status = statusMap[localStatus];
    const firstItem = order.items[0];
    const extraCount = order.items.length - 1;

    async function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
        const newStatus = e.target.value as OrderStatus;
        const prevStatus = localStatus;

        setLocalStatus(newStatus);
        setUpdating(true);

        try {
            await onStatusChange?.({ id: order.id, status: newStatus });
        } catch (err) {
            setLocalStatus(prevStatus);
            console.error("Failed to update order status:", err);
        } finally {
            setUpdating(false);
        }
    }

    return (
        <div
            className="rounded-2xl border transition-colors w-full"
            style={{ background: "var(--card)", borderColor: "var(--border)" }}
        >
            <div className="w-full flex items-center gap-3 sm:gap-4 p-3.5 sm:p-4 text-left">
                <button
                    type="button"
                    onClick={() => setOpen((o) => !o)}
                    className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0 text-left cursor-pointer"
                >
                    <div
                        className="shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border"
                        style={{ borderColor: "var(--border)", background: "var(--accent-soft)" }}
                    >
                        {firstItem?.images?.[0] && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={firstItem.images[0]}
                                alt={firstItem.productNameUk}
                                className="w-full h-full object-cover"
                            />
                        )}
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span
                                className="text-sm font-medium truncate"
                                style={{ color: "var(--text)" }}
                            >
                                {lng === "en" ? firstItem?.productName : firstItem?.productNameUk}
                            </span>
                            {extraCount > 0 && (
                                <span
                                    className="text-xs px-2 py-0.5 rounded-full tabular-nums"
                                    style={{ background: "var(--tag)", color: "var(--tag-text)" }}
                                >
                                    +{extraCount}
                                </span>
                            )}
                        </div>
                        <p className="text-xs mt-1 truncate" style={{ color: "var(--muted)" }}>
                            {formatDate(order.createdAt, lng)} · {order.address}
                        </p>
                    </div>
                </button>

                <div className="hidden sm:flex items-center gap-2 shrink-0">
                    <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: status.dot }}
                    />
                    {editableStatus ? (
                        <select
                            value={localStatus}
                            onChange={handleStatusChange}
                            disabled={updating}
                            onClick={(e) => e.stopPropagation()}
                            className="min-h-[40px] text-xs rounded-xl px-2.5 py-1.5 border bg-[var(--bg)] cursor-pointer disabled:opacity-50"
                            style={{ color: "var(--text)", borderColor: "var(--border)" }}
                        >
                            {statusOrder.map((s) => (
                                <option key={s} value={s}>
                                    {statusMap[s].label}
                                </option>
                            ))}
                        </select>
                    ) : (
                        <span className="text-xs" style={{ color: "var(--muted)" }}>
                            {status.label}
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setOpen((o) => !o)}
                    className="text-right shrink-0 tabular-nums cursor-pointer"
                >
                    <p className="text-sm font-semibold" style={{ color: "var(--price)" }}>
                        {formatPrice(order.totalPrice)}
                    </p>
                    <p className="text-xs sm:hidden" style={{ color: "var(--muted)" }}>
                        {status.label}
                    </p>
                </button>

                <button
                    type="button"
                    aria-label="Toggle order details"
                    onClick={() => setOpen((o) => !o)}
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                >
                    <svg
                        className="shrink-0 transition-transform"
                        style={{
                            transform: open ? "rotate(180deg)" : "rotate(0deg)",
                            color: "var(--muted)",
                        }}
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                    >
                        <path
                            d="M6 9l6 6 6-6"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>
            </div>

            {editableStatus && (
                <div className="sm:hidden px-3.5 pb-3.5">
                    <select
                        value={localStatus}
                        onChange={handleStatusChange}
                        disabled={updating}
                        className="min-h-[44px] text-xs w-full rounded-xl px-3 py-2 border bg-[var(--bg)]"
                        style={{ color: "var(--text)", borderColor: "var(--border)" }}
                    >
                        {statusOrder.map((s) => (
                            <option key={s} value={s}>
                                {statusMap[s].label}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            {open && (
                <div
                    className="border-t px-3.5 sm:px-4 py-3 space-y-3"
                    style={{ borderColor: "var(--border)" }}
                >
                    {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3">
                            <div
                                className="shrink-0 w-12 h-12 rounded-lg overflow-hidden border"
                                style={{ borderColor: "var(--border)", background: "var(--accent-soft)" }}
                            >
                                {item.images?.[0] && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={item.images[0]}
                                        alt={item.productNameUk}
                                        className="w-full h-full object-cover"
                                    />
                                )}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm truncate" style={{ color: "var(--text)" }}>
                                    {lng === "en" ? item.productName : item.productNameUk}
                                </p>
                                <p className="text-xs tabular-nums" style={{ color: "var(--muted)" }}>
                                    {lng === "en" ? item.colorName : item.colorNameUk}, {item.sizeName} · ×{item.quantity}
                                </p>
                            </div>
                            <p className="text-sm shrink-0 tabular-nums font-medium" style={{ color: "var(--text)" }}>
                                {formatPrice(item.price * item.quantity)}
                            </p>
                        </div>
                    ))}

                    <div
                        className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-xs tabular-nums"
                        style={{ borderColor: "var(--border)", color: "var(--muted)" }}
                    >
                        <span>№ {order.id.slice(0, 8)}</span>
                        <span>
                            {order.payment.paymentSystem} •••• {order.payment.number.slice(-4)}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}

export default OrderRowForStore;
