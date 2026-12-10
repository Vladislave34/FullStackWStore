'use client'

import Icon from "@/app/[lng]/UI/Icon";
import React from "react";
import { orderApi } from "@/services/orderService";
import OrderRowForStore from "@/app/[lng]/UI/OrderRowForStore";
import { useT } from "next-i18next/client";
import { usePathname } from "next/navigation";

const Page = () => {
    const { t } = useT('profile');
    const { data, isLoading } = orderApi.useGetOrdersForStoreQuery();
    const [editStatus] = orderApi.useUpdateStatusMutation();
    const pathname = usePathname();
    const lng = pathname.split('/')[1] ?? "uk";

    return (
        <div className="p-4 sm:p-6 lg:p-8 min-h-[calc(100vh-75px)] w-full">
            <div className="flex flex-wrap gap-3 py-2 mb-6 justify-between items-center">
                <h1 className="text-[var(--text)] text-2xl sm:text-3xl font-semibold tracking-tight">
                    {t('orders')}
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
                <div className="w-full rounded-2xl bg-[var(--card)] border border-[var(--border)] p-8 sm:p-12 text-center">
                    <p className="text-base font-medium text-[var(--muted)]">
                        {t("empty_store_orders")}
                    </p>
                </div>
            ) : (
                <div className="flex flex-col gap-3 w-full">
                    {data.map((order) => (
                        <OrderRowForStore
                            order={order}
                            editableStatus={true}
                            onStatusChange={editStatus}
                            key={order.id}
                            lng={lng}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Page;
