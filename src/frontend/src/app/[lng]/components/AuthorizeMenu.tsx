'use client'

import { FC, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CgProfile } from "react-icons/cg";
import Icon from "@/app/[lng]/UI/Icon";
import IUser from "@/models/auth/IUser";
import { logout } from "@/store/reducers/authSlice";
import { useAppDispatch } from "@/hooks/redux";
import { usePathname, useRouter } from "next/navigation";
import { useT } from "next-i18next/client";

interface AuthorizeMenuProps {
    user: IUser;
}

const AuthorizeMenu: FC<AuthorizeMenuProps> = ({ user }) => {
    const [open, setOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const dispatch = useAppDispatch();
    const router = useRouter();
    const pathname = usePathname();

    const currentLang = pathname.split('/')[1] || "uk";
    const { t } = useT('authorize_menu');

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div ref={menuRef} className="relative">
            <button
                type="button"
                aria-label={user.username || t('profile')}
                onClick={() => setOpen(prev => !prev)}
                className="
                    min-w-[44px] min-h-[44px] rounded-xl
                    flex items-center justify-center
                    hover:opacity-90 active:scale-95
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                    transition
                "
            >
                <Icon height={44} width={44} isOpen={open}>
                    {user?.image ? (
                        <Image
                            className="rounded-full object-cover w-7 h-7"
                            src={user.image}
                            alt={user.username || "Avatar"}
                            width={28}
                            height={28}
                            priority
                            unoptimized
                        />
                    ) : (
                        <CgProfile size={24} color="var(--accent-mid)" />
                    )}
                </Icon>
            </button>

            <div
                className={`
                    absolute right-0 top-13
                    w-52
                    rounded-xl
                    border border-[var(--border)]
                    bg-[var(--surface)]
                    shadow-lg
                    overflow-hidden
                    transition-all duration-200
                    z-50
                    ${open
                        ? "opacity-100 visible translate-y-0"
                        : "opacity-0 invisible -translate-y-2 pointer-events-none"
                    }
                `}
            >
                <div className="px-4 py-3 text-sm font-semibold truncate text-[var(--text)] border-b border-[var(--border)]">
                    {user.username}
                </div>
                <button
                    type="button"
                    className="
                        w-full text-left min-h-[44px] px-4 py-2.5 text-sm
                        text-[var(--text)]
                        hover:bg-[var(--accent-soft)]
                        focus:outline-none focus-visible:bg-[var(--accent-soft)]
                        transition cursor-pointer
                    "
                    onClick={() => {
                        setOpen(false);
                        router.push(`/${currentLang}/profile/my-orders`);
                    }}
                >
                    {t("myorders")}
                </button>

                <button
                    type="button"
                    className="
                        w-full text-left min-h-[44px] px-4 py-2.5 text-sm
                        text-[var(--text)]
                        hover:bg-[var(--accent-soft)]
                        focus:outline-none focus-visible:bg-[var(--accent-soft)]
                        transition cursor-pointer
                    "
                    onClick={() => {
                        setOpen(false);
                        router.push(`/${currentLang}/profile/details`);
                    }}
                >
                    {t('profile')}
                </button>

                <button
                    type="button"
                    className="
                        w-full text-left min-h-[44px] px-4 py-2.5 text-sm
                        text-[var(--sale)]
                        hover:bg-[var(--accent-soft)]
                        focus:outline-none focus-visible:bg-[var(--accent-soft)]
                        transition cursor-pointer border-t border-[var(--border)]
                    "
                    onClick={() => {
                        setOpen(false);
                        dispatch(logout());
                    }}
                >
                    {t("logout")}
                </button>
            </div>
        </div>
    );
};

export default AuthorizeMenu;
