'use client'

import { useFormikContext } from "formik";

interface FormikInputProps<T> {
    name: keyof T;
    label: string;
    type?: string;
    placeholder?: string;
}

function FormikInput<T extends Record<string, string | number>>({
    name,
    label,
    type = "text",
    placeholder,
}: FormikInputProps<T>) {
    const { values, errors, touched, handleChange, handleBlur } =
        useFormikContext<T>();

    return (
        <div className="flex flex-col gap-1.5">
            <label className="text-xs sm:text-[13px] font-medium text-[var(--muted)]">
                {label}
            </label>
            <input
                name={name as string}
                type={type}
                value={values[name] as string | number}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder={placeholder}
                className="
                    min-h-[44px]
                    bg-[var(--search)]
                    border border-[var(--border)]
                    rounded-xl
                    px-3.5 py-2.5
                    text-sm text-[var(--placeholder)]
                    placeholder:text-[var(--muted)]
                    outline-none
                    transition-colors
                    focus:border-[var(--accent-mid)]
                    w-full
                "
            />
            {touched[name] && errors[name] && (
                <span className="text-[var(--sale)] text-xs">
                    {errors[name] as string}
                </span>
            )}
        </div>
    );
}

export default FormikInput;
