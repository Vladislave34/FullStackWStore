import CategoryList from "@/app/[lng]/components/CategoryList";
import Carousel from "@/app/[lng]/components/Carousel";
import { getT } from "next-i18next/server";
import Link from "next/link";

const Hero = async ({ lng }: { lng: string }) => {
    const { t } = await getT("hero", { lng });

    return (
        <section
            style={{
                background: "var(--surface)",
                borderBottom: "1px solid var(--border)",
            }}
            className="w-full pt-[68px] md:pt-[75px]"
        >
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-stretch">
                <div className="w-full md:flex-1 px-4 py-6 sm:px-6 sm:py-8 md:py-10 flex flex-col justify-center gap-4 sm:gap-6">
                    <p
                        style={{ color: "var(--muted)" }}
                        className="text-xs sm:text-sm font-semibold tracking-wider uppercase"
                    >
                        {t("collection")}
                    </p>
                    <h1
                        style={{ color: "var(--text)" }}
                        className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight leading-tight"
                    >
                        {t("title")}
                    </h1>
                    <p
                        style={{ color: "var(--muted)" }}
                        className="text-sm lg:text-base leading-relaxed w-full md:max-w-md"
                    >
                        {t("subtitle")}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                        <Link
                            href={`/${lng}/products/all?page=1`}
                            style={{ background: "var(--btn)" }}
                            className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex justify-center items-center hover:opacity-90 active:scale-[0.99] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
                        >
                            {t("btn")}
                        </Link>
                        <Link
                            href={`/${lng}/products/all?hasSale=true&page=1`}
                            className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-[var(--text)] border border-[var(--border)] bg-[var(--bg)] flex justify-center items-center hover:bg-[var(--accent-soft)] active:scale-[0.99] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
                        >
                            {t("sale")}
                        </Link>
                    </div>
                </div>

                <div className="w-full md:flex-1 px-4 pb-4 sm:px-6 md:p-0 flex">
                    <div className="w-full rounded-2xl md:rounded-none overflow-hidden">
                        <Carousel />
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto w-full overflow-x-auto no-scrollbar border-t border-[var(--border)]">
                <CategoryList all={t("categories")} />
            </div>
        </section>
    );
};

export default Hero;
