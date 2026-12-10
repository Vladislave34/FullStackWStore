import Icon from "@/app/[lng]/UI/Icon";
import SearchBar from "@/app/[lng]/UI/SearchBar";
import SwitchThemeIcon from "@/app/[lng]/UI/SwitchThemeIcon";
import SwitchLocaleIcon from "@/app/[lng]/UI/SwitchLocaleIcon";
import MobileMenu from "@/app/[lng]/components/MobileMenu";
import Menu from "@/app/[lng]/UI/Menu";
import { FaCartShopping } from "react-icons/fa6";
import { FC } from "react";
import { getT } from "next-i18next/server";
import Link from "next/link";
import NavLink from "@/app/[lng]/UI/NavLink";

interface Props {
    params: Promise<{
        lng: string;
    }>;
}

const Header: FC<Props> = async ({ params }) => {
    const { lng } = await params;
    const { t } = await getT('nav', { lng });

    return (
        <header
            style={{
                background: "var(--surface)",
                borderBottom: "1px solid var(--border)",
            }}
            className="w-full px-4 sm:px-6 flex justify-between items-center h-[68px] md:h-[75px] fixed top-0 left-0 right-0 z-50"
        >
            {/* Logo */}
            <Link
                href={`/${lng}?page=1`}
                style={{ color: "var(--text)" }}
                className="text-xl font-bold tracking-tight min-h-[44px] flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)] rounded-lg"
            >
                W<span style={{ color: "var(--muted)" }}>Store</span>
            </Link>

            {/* Desktop Nav */}
            <nav
                style={{ color: "var(--muted)" }}
                className="hidden md:flex items-center gap-6 text-base"
            >
                <NavLink lng={lng} choice={"genderId"} gender={"women"}>
                    {t("women")}
                </NavLink>
                <NavLink lng={lng} choice={"genderId"} gender={"men"}>
                    {t("men")}
                </NavLink>
                <NavLink lng={lng} choice={"hasSale"}>
                    {t("sale")}
                </NavLink>
            </nav>

            {/* Desktop Actions */}
            <div className="hidden md:flex flex-row items-center gap-3 lg:gap-4 justify-end">
                <SearchBar />
                <SwitchLocaleIcon />
                <SwitchThemeIcon />
                <Link
                    href={`/${lng}/profile/cart`}
                    aria-label={t("cart")}
                    className="min-h-[44px] min-w-[44px] rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)] active:scale-95 transition-transform"
                >
                    <Icon height={44} width={44}>
                        <FaCartShopping size={20} color="var(--accent-mid)" />
                    </Icon>
                </Link>
                <Menu />
            </div>

            {/* Mobile Actions */}
            <div className="flex md:hidden items-center gap-2">
                <MobileMenu
                    lng={lng}
                    links={[
                        { key: "women", label: t("women") },
                        { key: "men", label: t("men") },
                        { key: "sale", label: t("sale") },
                    ]}
                />
            </div>
        </header>
    );
};

export default Header;
