'use client'

import { useFormikContext } from "formik";

interface Option {
    value: string | number;
    label: string;
}

interface FormikSelectProps<T> {
    name: keyof T;
    label: string;
    options: Option[];
    placeholder?: string;
}

function FormikSelect<T extends object>({
    name,
    label,
    options,
    placeholder,
}: FormikSelectProps<T>) {
    const { values, handleChange, handleBlur } = useFormikContext<T>();

    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <label className="text-xs sm:text-[13px] font-medium text-[var(--muted)]">
                    {label}
                </label>
            )}
            <div className="relative">
                <select
                    name={name as string}
                    value={values[name] as string | number}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="
                        min-h-[44px]
                        bg-[var(--search)]
                        border border-[var(--border)]
                        rounded-xl
                        px-3.5 py-2.5 pr-10
                        text-sm text-[var(--placeholder)]
                        outline-none
                        transition-colors
                        focus:border-[var(--accent-mid)]
                        w-full
                        appearance-none
                        cursor-pointer
                    "
                >
                    {placeholder && (
                        <option value="" disabled>
                            {placeholder}
                        </option>
                    )}
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>

                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5">
                    <svg
                        className="w-4 h-4 text-[var(--muted)]"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>
        </div>
    );
}

export default FormikSelect;
