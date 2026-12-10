'use client'

import { useEffect, useState } from "react";
import Image from "next/image";

const ScaleImage = ({ image, alt = "Image" }: { image: string; alt?: string }) => {
    const [isScaled, setIsScaled] = useState(false);

    useEffect(() => {
        if (!isScaled) return;
        document.body.style.overflow = "hidden";
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setIsScaled(false);
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isScaled]);

    return (
        <div className="shrink-0">
            <button
                type="button"
                onClick={() => setIsScaled(true)}
                className="relative w-14 h-14 rounded-xl overflow-hidden border border-[var(--border)] block cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
            >
                <Image
                    src={image}
                    alt={alt}
                    fill
                    unoptimized
                    className="object-cover"
                />
            </button>

            {isScaled && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs"
                    onClick={() => setIsScaled(false)}
                >
                    <div
                        className="relative w-full max-w-3xl max-h-[85dvh] bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-xl p-4 sm:p-6 animate-in fade-in zoom-in-95 duration-150"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            aria-label="Close"
                            onClick={() => setIsScaled(false)}
                            className="absolute top-2.5 right-2.5 z-10 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[var(--text)] bg-[var(--surface)]/80 hover:bg-[var(--accent-soft)] cursor-pointer"
                        >
                            ✕
                        </button>
                        <div className="relative w-full h-[65dvh]">
                            <Image src={image} alt={alt} fill unoptimized className="object-contain" />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScaleImage;
