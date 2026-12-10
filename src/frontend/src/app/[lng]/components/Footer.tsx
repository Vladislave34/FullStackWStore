import Link from "next/link";
import { FaInstagram, FaFacebookF, FaTelegramPlane } from "react-icons/fa";
import { getT } from "next-i18next/server";

interface FooterProps {
    lng?: string;
}

const Footer = async ({ lng = "uk" }: FooterProps) => {
    const { t } = await getT("nav", { lng });

    const columns = [
        {
            title: t("footer_shop"),
            links: [
                { label: t("catalog"), href: `/${lng}/products/all?page=1` },
                { label: t("footer_new"), href: `/${lng}/products/all?page=1` },
                { label: t("sale"), href: `/${lng}/products/all?hasSale=true&page=1` },
            ],
        },
        {
            title: t("footer_info"),
            links: [
                { label: t("footer_about"), href: `/${lng}/products/all?page=1` },
                { label: t("footer_delivery"), href: `/${lng}/products/all?page=1` },
                { label: t("footer_returns"), href: `/${lng}/products/all?page=1` },
            ],
        },
        {
            title: t("footer_support"),
            links: [
                { label: t("footer_contacts"), href: `/${lng}/products/all?page=1` },
                { label: t("footer_faq"), href: `/${lng}/products/all?page=1` },
            ],
        },
    ];

    return (
        <footer
            style={{ background: "var(--surface)", borderTop: "1px solid var(--border)" }}
            className="w-full z-20"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10">
                <div className="flex flex-col gap-3">
                    <span style={{ color: "var(--text)" }} className="text-xl font-semibold tracking-tight">
                        WStore
                    </span>
                    <p style={{ color: "var(--muted)" }} className="text-sm leading-relaxed max-w-xs">
                        {t("footer_tagline")}
                    </p>
                    <div className="flex gap-3 mt-1">
                        <a
                            href="#instagram"
                            aria-label="Instagram"
                            style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:opacity-80 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
                        >
                            <FaInstagram size={17} />
                        </a>
                        <a
                            href="#facebook"
                            aria-label="Facebook"
                            style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:opacity-80 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
                        >
                            <FaFacebookF size={17} />
                        </a>
                        <a
                            href="#telegram"
                            aria-label="Telegram"
                            style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:opacity-80 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
                        >
                            <FaTelegramPlane size={17} />
                        </a>
                    </div>
                </div>

                {columns.map((col) => (
                    <div key={col.title} className="flex flex-col gap-2.5">
                        <span style={{ color: "var(--text)" }} className="text-sm font-semibold uppercase tracking-wide">
                            {col.title}
                        </span>
                        <div className="flex flex-col gap-1">
                            {col.links.map((link) => (
                                <Link
                                    key={link.label}
                                    href={link.href}
                                    style={{ color: "var(--muted)" }}
                                    className="text-sm py-1.5 hover:text-[var(--text)] transition-colors w-fit"
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div
                style={{ borderTop: "1px solid var(--border)" }}
                className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row justify-between items-center gap-3 text-center sm:text-left"
            >
                <span style={{ color: "var(--muted)" }} className="text-xs">
                    © {new Date().getFullYear()} WStore. {t("footer_rights")}
                </span>
                <div className="flex flex-wrap justify-center gap-4">
                    <Link href={`/${lng}/products/all?page=1`} style={{ color: "var(--muted)" }} className="text-xs py-1 hover:text-[var(--text)] transition-colors">
                        {t("footer_privacy")}
                    </Link>
                    <Link href={`/${lng}/products/all?page=1`} style={{ color: "var(--muted)" }} className="text-xs py-1 hover:text-[var(--text)] transition-colors">
                        {t("footer_terms")}
                    </Link>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
