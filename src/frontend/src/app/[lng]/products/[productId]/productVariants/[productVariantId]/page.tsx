import ProductPageBody from "@/app/[lng]/components/ProductPageBody";

export default async function Page({ params }: { params: Promise<{ lng: string }> }) {
    const { lng } = await params;

    return (
        <div className="w-full min-h-screen bg-[var(--bg)]">
            <ProductPageBody lng={lng} />
        </div>
    );
}

