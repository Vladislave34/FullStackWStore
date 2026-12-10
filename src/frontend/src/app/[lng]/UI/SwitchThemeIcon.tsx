"use client";

import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import Icon from "@/app/[lng]/UI/Icon";
import { FaMoon, FaSun } from "react-icons/fa";

export default function SwitchThemeIcon() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    if (!mounted) {
        return (
            <div className="min-h-[44px] min-w-[44px]">
                <Icon height={44} width={44}>
                    <div style={{ width: 20, height: 20 }} />
                </Icon>
            </div>
        );
    }

    const switchTheme = () =>
        setTheme(resolvedTheme === "dark" ? "light" : "dark");

    return (
        <button
            type="button"
            onClick={switchTheme}
            aria-label="Toggle theme"
            className="min-h-[44px] min-w-[44px] rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)] active:scale-95 transition-transform"
        >
            <Icon height={44} width={44}>
                {resolvedTheme === "dark"
                    ? <FaMoon size={19} color="var(--accent-mid)" />
                    : <FaSun size={19} color="var(--accent-mid)" />}
            </Icon>
        </button>
    );
}
