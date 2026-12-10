"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaCartShopping, FaHeart, FaBagShopping, FaStore } from "react-icons/fa6";
import { CgProfile } from "react-icons/cg";
import { FcGoogle } from "react-icons/fc";
import { useGoogleLogin } from "@react-oauth/google";
import { useT } from "next-i18next/client";
import SwitchThemeIcon from "@/app/[lng]/UI/SwitchThemeIcon";
import SwitchLocaleIcon from "@/app/[lng]/UI/SwitchLocaleIcon";
import SearchBar from "@/app/[lng]/UI/SearchBar";
import NavLink from "@/app/[lng]/UI/NavLink";
import Modal from "@/app/[lng]/UI/Modal";
import LoginForm from "@/app/[lng]/UI/forms/LoginForm";
import RegisterForm from "@/app/[lng]/UI/forms/RegisterForm";
import useModal from "@/hooks/useModal";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { loginSuccess, logout } from "@/store/reducers/authSlice";
import { useLoginByGoogleMutation } from "@/services/authService";

interface MobileNavItem {
    key: "women" | "men" | "sale";
    label: string;
}

export default function MobileMenu({
    links,
    lng,
}: {
    links: MobileNavItem[];
    lng: string;
}) {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const user = useAppSelector((state) => state.authSlice.user);

    const { t: tNav } = useT("nav");
    const { t: tGuest } = useT("guest_menu");
    const { t: tAuth } = useT("authorize_menu");
    const { t: tProfile } = useT("profile");

    const modalLogin = useModal();
    const modalRegister = useModal();
    const [loginByGoogle] = useLoginByGoogleMutation();

    const loginUseGoogle = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            try {
                const response = await loginByGoogle(tokenResponse.access_token).unwrap();
                dispatch(loginSuccess(response));
                setOpen(false);
                router.push(`/${lng}`);
            } catch (error) {
                console.error("Google login error:", error);
            }
        },
    });

    // Close menu on route change
    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    // Lock body scroll & Escape listener when drawer is open
    useEffect(() => {
        if (!open) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = prevOverflow;
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return (
        <>
            {/* Quick Cart icon on mobile header */}
            <Link
                href={`/${lng}/profile/cart`}
                aria-label={tNav("cart")}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[var(--accent-soft)] hover:opacity-90 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
            >
                <FaCartShopping size={19} color="var(--accent-mid)" />
            </Link>

            {/* Burger toggle button */}
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-label={open ? tNav("close_menu") : tNav("menu")}
                aria-expanded={open}
                style={{ color: "var(--text)" }}
                className="flex flex-col justify-center items-center min-w-[44px] min-h-[44px] rounded-xl bg-[var(--accent-soft)] gap-[5px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)] active:scale-95 transition"
            >
                <span
                    className={`block h-[2px] w-5 bg-current transition-transform duration-300 ${
                        open ? "translate-y-[7px] rotate-45" : ""
                    }`}
                />
                <span
                    className={`block h-[2px] w-5 bg-current transition-opacity duration-300 ${
                        open ? "opacity-0" : ""
                    }`}
                />
                <span
                    className={`block h-[2px] w-5 bg-current transition-transform duration-300 ${
                        open ? "-translate-y-[7px] -rotate-45" : ""
                    }`}
                />
            </button>

            {/* Backdrop + Drawer */}
            {open && (
                <>
                    <div
                        className="fixed inset-0 top-[68px] bg-black/40 backdrop-blur-xs z-40"
                        onClick={() => setOpen(false)}
                    />
                    <div
                        style={{
                            background: "var(--surface)",
                            borderTop: "1px solid var(--border)",
                        }}
                        className="fixed top-[68px] left-0 right-0 max-h-[calc(100dvh-68px)] overflow-y-auto z-50 flex flex-col px-4 py-5 gap-5 shadow-xl border-b border-[var(--border)]"
                    >
                        {/* Search */}
                        <SearchBar fullWidth onSearchSubmit={() => setOpen(false)} />

                        {/* Catalog & Gender Links */}
                        <div className="flex flex-col">
                            <Link
                                href={`/${lng}/products/all?page=1`}
                                onClick={() => setOpen(false)}
                                className="min-h-[44px] flex items-center justify-between text-base font-medium text-[var(--text)] border-b border-[var(--border)] py-2.5 active:opacity-75"
                            >
                                <span>{tNav("catalog")}</span>
                                <span className="text-[var(--muted)]">→</span>
                            </Link>

                            {links.map((link) => (
                                <div
                                    key={link.key}
                                    onClick={() => setOpen(false)}
                                    className="min-h-[44px] flex items-center text-base font-medium text-[var(--muted)] border-b border-[var(--border)] py-2.5"
                                >
                                    <NavLink
                                        lng={lng}
                                        choice={link.key === "sale" ? "hasSale" : "genderId"}
                                        gender={link.key === "sale" ? undefined : link.key}
                                    >
                                        <span className="block w-full py-1">{link.label}</span>
                                    </NavLink>
                                </div>
                            ))}
                        </div>

                        {/* User / Guest Section */}
                        {user ? (
                            <div className="flex flex-col gap-2 bg-[var(--bg)] rounded-2xl p-3 border border-[var(--border)]">
                                <div className="flex items-center gap-3 px-2 py-1.5 border-b border-[var(--border)] pb-3">
                                    {user.image ? (
                                        <Image
                                            src={user.image}
                                            alt={user.username || "User"}
                                            width={40}
                                            height={40}
                                            className="w-10 h-10 rounded-full object-cover border border-[var(--border)]"
                                            unoptimized
                                        />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
                                            <CgProfile size={22} color="var(--accent)" />
                                        </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold text-[var(--text)] truncate">
                                            {user.username}
                                        </p>
                                        <p className="text-xs text-[var(--muted)] truncate">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 pt-1">
                                    <Link
                                        href={`/${lng}/profile/details`}
                                        onClick={() => setOpen(false)}
                                        className="min-h-[44px] px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center gap-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--accent-soft)] transition"
                                    >
                                        <CgProfile size={18} className="shrink-0 text-[var(--accent)]" />
                                        <span className="truncate">{tAuth("profile")}</span>
                                    </Link>
                                    <Link
                                        href={`/${lng}/profile/my-orders`}
                                        onClick={() => setOpen(false)}
                                        className="min-h-[44px] px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center gap-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--accent-soft)] transition"
                                    >
                                        <FaBagShopping size={16} className="shrink-0 text-[var(--accent)]" />
                                        <span className="truncate">{tAuth("myorders")}</span>
                                    </Link>
                                    <Link
                                        href={`/${lng}/profile/favourite`}
                                        onClick={() => setOpen(false)}
                                        className="min-h-[44px] px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center gap-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--accent-soft)] transition"
                                    >
                                        <FaHeart size={16} className="shrink-0 text-[var(--accent)]" />
                                        <span className="truncate">{tProfile("favourite")}</span>
                                    </Link>
                                    <Link
                                        href={`/${lng}/profile/store`}
                                        onClick={() => setOpen(false)}
                                        className="min-h-[44px] px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center gap-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--accent-soft)] transition"
                                    >
                                        <FaStore size={16} className="shrink-0 text-[var(--accent)]" />
                                        <span className="truncate">{tProfile("store")}</span>
                                    </Link>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setOpen(false);
                                        dispatch(logout());
                                    }}
                                    className="min-h-[44px] mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-medium text-[var(--sale)] hover:bg-[var(--accent-soft)] active:scale-[0.99] transition cursor-pointer"
                                >
                                    {tAuth("logout")}
                                </button>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2.5">
                                <div className="grid grid-cols-2 gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setOpen(false);
                                            modalLogin.openModal();
                                        }}
                                        style={{ background: "var(--btn)" }}
                                        className="min-h-[44px] rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.99] transition cursor-pointer"
                                    >
                                        {tGuest("login")}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setOpen(false);
                                            modalRegister.openModal();
                                        }}
                                        className="min-h-[44px] rounded-xl border border-[var(--border)] bg-[var(--bg)] text-sm font-semibold text-[var(--text)] hover:bg-[var(--accent-soft)] active:scale-[0.99] transition cursor-pointer"
                                    >
                                        {tGuest("register")}
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setOpen(false);
                                        loginUseGoogle();
                                    }}
                                    className="min-h-[44px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] flex items-center justify-center gap-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--accent-soft)] active:scale-[0.99] transition cursor-pointer"
                                >
                                    <FcGoogle size={18} />
                                    <span>Google</span>
                                </button>
                            </div>
                        )}

                        {/* Preferences Row: Language + Theme */}
                        <div className="flex items-center justify-between pt-1 border-t border-[var(--border)]">
                            <SwitchLocaleIcon />
                            <SwitchThemeIcon />
                        </div>
                    </div>
                </>
            )}

            <Modal {...modalLogin} title={tGuest("login")} size="sm">
                <LoginForm closeModal={modalLogin.closeModal} />
            </Modal>
            <Modal {...modalRegister} title={tGuest("register")} size="md">
                <RegisterForm closeModal={modalRegister.closeModal} />
            </Modal>
        </>
    );
}
