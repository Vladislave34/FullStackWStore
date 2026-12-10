'use client'

import { useEffect, useRef, useState } from "react";
import Icon from "@/app/[lng]/UI/Icon";
import useModal from "@/hooks/useModal";
import Modal from "@/app/[lng]/UI/Modal";
import LoginForm from "@/app/[lng]/UI/forms/LoginForm";
import RegisterForm from "@/app/[lng]/UI/forms/RegisterForm";
import { CgProfile } from "react-icons/cg";
import { useGoogleLogin } from "@react-oauth/google";
import { loginSuccess } from "@/store/reducers/authSlice";
import { useLoginByGoogleMutation } from "@/services/authService";
import { useAppDispatch } from "@/hooks/redux";
import { useRouter } from "next/navigation";
import { useT } from 'next-i18next/client';

const GuestMenu = () => {
    const [open, setOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const modalLogin = useModal();
    const modalRegister = useModal();
    const [loginByGoogle] = useLoginByGoogleMutation();
    const dispatch = useAppDispatch();
    const navigate = useRouter();
    const { t } = useT('guest_menu');

    const loginUseGoogle = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            try {
                const response = await loginByGoogle(tokenResponse.access_token).unwrap();
                dispatch(loginSuccess(response));
                setOpen(false);
                navigate.push('/');
            } catch (error) {
                console.error("Google логін не вдалий:", error);
            }
        },
    });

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
        <>
            <div ref={menuRef} className="relative">
                <button
                    type="button"
                    aria-label={t("login")}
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
                        <CgProfile size={24} color="var(--accent-mid)" />
                    </Icon>
                </button>

                <div
                    className={`
                        absolute right-0 top-13
                        w-48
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
                            modalRegister.openModal();
                        }}
                    >
                        {t('register')}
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
                            modalLogin.openModal();
                        }}
                    >
                        {t("login")}
                    </button>

                    <button
                        type="button"
                        className="
                            w-full text-left min-h-[44px] px-4 py-2.5 text-sm
                            text-[var(--text)]
                            hover:bg-[var(--accent-soft)]
                            focus:outline-none focus-visible:bg-[var(--accent-soft)]
                            transition cursor-pointer border-t border-[var(--border)]
                        "
                        onClick={(event) => {
                            event.preventDefault();
                            setOpen(false);
                            loginUseGoogle();
                        }}
                    >
                        Google
                    </button>
                </div>
            </div>
            <Modal {...modalLogin} title={t("login")} size="sm">
                <LoginForm closeModal={modalLogin.closeModal} />
            </Modal>
            <Modal {...modalRegister} title={t('register')} size="md">
                <RegisterForm closeModal={modalRegister.closeModal} />
            </Modal>
        </>
    );
};

export default GuestMenu;
