"use client"

import EditStoreForm from "@/app/[lng]/UI/forms/EditStoreForm";
import { storeApi } from "@/services/storeService";

const Page = () => {
    const { data, isLoading } = storeApi.useGetStoreQuery();
    const [editStore] = storeApi.useEditStoreMutation();

    if (isLoading || data === undefined) {
        return (
            <div className="p-4 sm:p-6 lg:p-8 w-full">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="h-80 rounded-2xl bg-[var(--card)] border border-[var(--border)] animate-pulse" />
                    <div className="h-80 rounded-2xl bg-[var(--card)] border border-[var(--border)] animate-pulse" />
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 flex justify-center items-start min-h-[calc(100vh-75px)] w-full">
            <EditStoreForm
                store={data}
                isLoading={isLoading}
                onSubmit={async (values) => {
                    await editStore(values).unwrap();
                }}
            />
        </div>
    );
};

export default Page;
