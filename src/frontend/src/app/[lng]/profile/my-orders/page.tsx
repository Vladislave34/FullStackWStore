'use client'

import React from "react";
import Link from "next/link";
import { orderApi } from "@/services/orderService";
import OrderRow from "@/app/[lng]/UI/OrderRow";
import Icon from "@/app/[lng]/UI/Icon";
import { useT } from "next-i18next/client";
import { usePathname } from "next/navigation";

const MyOrders = () => {
    const { t } = useT('profile');
    const { data, isLoading } = orderApi.useGetMyOrdersQuery();
    const pathname = usePathname();
    const lng = pathname.split('/')[1] ?? "uk";

    return (
        <div className="p-4 sm:p-6 lg:p-8 min-h-[calc(100vh-75px)] w-full">
            <div className="flex flex-wrap gap-3 py-2 mb-6 justify-between items-center">
                <h1 className="text-[var(--text)] text-2xl sm:text-3xl font-semibold tracking-tight">
                    {t("my_orders")}
                </h1>
                <Icon width={44} height={44}>
                    <span className="text-[var(--text)] text-base font-semibold tabular-nums">
                        {data?.length ?? 0}
                    </span>
                </Icon>
            </div>

            {isLoading ? (
                <div className="flex flex-col gap-3 w-full">
                    {[1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="h-24 w-full rounded-2xl bg-[var(--card)] border border-[var(--border)] animate-pulse"
                        />
                    ))}
                </div>
            ) : !data || data.length === 0 ? (
                <div className="w-full rounded-2xl bg-[var(--card)] border border-[var(--border)] p-8 sm:p-12 flex flex-col items-center text-center gap-3">
                    <h3 className="text-lg font-semibold tracking-tight text-[var(--text)]">
                        {t("empty_orders")}
                    </h3>
                    <p className="text-sm text-[var(--muted)] max-w-md">
                        {t("empty_orders_sub")}
                    </p>
                    <Link
                        href={`/${lng}/products/all?page=1`}
                        style={{ background: "var(--btn)" }}
                        className="mt-2 min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center hover:opacity-90 active:scale-95 transition"
                    >
                        {t("go_shopping")}
                    </Link>
                </div>
            ) : (
                <div className="flex flex-col gap-3 w-full">
                    {data.map((order) => (
                        <OrderRow order={order} key={order.id} lng={lng} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyOrders;
