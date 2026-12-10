import EditProfileForm from "@/app/[lng]/UI/forms/EditProfileForm";
import { Metadata } from "next";
import { getT } from "next-i18next/server";

type PageProps = { params: Promise<{ lng: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { lng } = await params;
    const { t } = await getT('pages', { lng });
    return { title: t('details') };
}

export default function Details() {
    return (
        <div className="p-4 sm:p-6 lg:p-8 flex justify-center items-start min-h-[calc(100vh-75px)] w-full">
            <EditProfileForm />
        </div>
    );
}
