'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import i18nConfig from "../../../../i18n.config";

export default function LanguageSwitcher() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const currentLang = pathname.split('/')[1];

    const changeLang = (lng: string) => {
        const segments = pathname.split('/');
        const hasLocale = i18nConfig.supportedLngs.includes(segments[1]);

        const newPath = hasLocale
            ? `/${lng}/${segments.slice(2).join('/')}`
            : `/${lng}${pathname}`;

        const query = searchParams.toString();
        const newUrl = query ? `${newPath}?${query}` : newPath;

        router.push(newUrl);
    };

    return (
        <div
            className="
                flex items-center
                rounded-xl
                border
                p-1
                gap-1
                min-h-[44px]
                bg-[var(--surface)]
                border-[var(--border)]
            "
        >
            {[
                { code: 'en', label: 'EN' },
                { code: 'uk', label: 'UA' },
            ].map((lang) => (
                <button
                    key={lang.code}
                    type="button"
                    onClick={() => changeLang(lang.code)}
                    className={`
                        min-h-[34px] min-w-[38px] px-3 py-1.5
                        text-xs sm:text-sm font-medium
                        rounded-lg
                        transition-all duration-200
                        cursor-pointer
                        focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                        active:scale-95
                        ${currentLang === lang.code
                            ? 'bg-[var(--btn)] text-white'
                            : 'text-[var(--text)] hover:bg-[var(--accent-soft)]'
                        }
                    `}
                >
                    {lang.label}
                </button>
            ))}
        </div>
    );
}
