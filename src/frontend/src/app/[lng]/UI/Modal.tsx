"use client"

import { type ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
    isOpen: boolean;
    closeModal: () => void;
    children: ReactNode;
    title?: string;
    size?: "sm" | "md" | "lg";
}

const sizeMap = {
    sm: "max-w-[380px]",
    md: "max-w-[480px]",
    lg: "max-w-[640px]",
};

const Modal = ({ isOpen, closeModal, children, title, size = "md" }: ModalProps) => {
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeModal();
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [isOpen, closeModal]);

    if (!isOpen) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-black/45 backdrop-blur-xs"
            onClick={closeModal}
        >
            <div
                className={`
                    relative w-full ${sizeMap[size]}
                    max-h-[90dvh] overflow-y-auto
                    bg-[var(--surface)]
                    border border-[var(--border)]
                    rounded-2xl
                    shadow-xl
                    p-4 sm:p-6
                    animate-in fade-in zoom-in-95 duration-150
                `}
                onClick={(e) => e.stopPropagation()}
            >
                {title ? (
                    <div className="flex items-center justify-between mb-4 gap-2">
                        <h2 className="text-lg font-semibold tracking-tight text-[var(--text)]">
                            {title}
                        </h2>
                        <button
                            type="button"
                            onClick={closeModal}
                            className="
                                min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center
                                rounded-xl text-[var(--muted)]
                                hover:bg-[var(--hover-bg)]
                                hover:text-[var(--text)]
                                transition-colors text-lg cursor-pointer
                                focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                            "
                            aria-label="Close"
                        >
                            ✕
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={closeModal}
                        className="
                            absolute top-2.5 right-2.5 z-10
                            min-w-[44px] min-h-[44px] flex items-center justify-center
                            rounded-xl text-[var(--muted)]
                            hover:bg-[var(--hover-bg)]
                            hover:text-[var(--text)]
                            transition-colors text-lg cursor-pointer
                            focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                        "
                        aria-label="Close"
                    >
                        ✕
                    </button>
                )}

                {children}
            </div>
        </div>,
        document.body
    );
};

export default Modal;
