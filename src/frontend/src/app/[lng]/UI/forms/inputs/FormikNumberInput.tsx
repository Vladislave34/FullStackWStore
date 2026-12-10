import { useFormikContext } from "formik";

interface FormikNumberInputProps<T> {
    name: keyof T;
    label: string;
    type?: string;
    placeholder?: string;
    min?: number;
    max?: number;
    step?: number;
}

function FormikNumberInput<T extends Record<string, string | number>>({
    name,
    label,
    min = 1,
    max = Infinity,
    step = 1,
}: FormikNumberInputProps<T>) {
    const { values, setFieldValue } = useFormikContext<T>();

    const currentValue = Number(values[name]) || 0;
    const clamp = (value: number) => Math.min(max, Math.max(min, value));

    const decrement = () => {
        setFieldValue(name as string, clamp(currentValue - step));
    };

    const increment = () => {
        setFieldValue(name as string, clamp(currentValue + step));
    };

    const isDecrementDisabled = currentValue <= min;
    const isIncrementDisabled = currentValue >= max;

    return (
        <div className="flex flex-col gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                {label}
            </span>
            <div className="flex flex-row items-center gap-4" role="group" aria-label={label}>
                <button
                    type="button"
                    onClick={decrement}
                    disabled={isDecrementDisabled}
                    aria-label={`Decrease ${label}`}
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-[var(--accent-soft)] text-[var(--text)] text-lg font-semibold flex items-center justify-center hover:opacity-85 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
                >
                    −
                </button>

                <span aria-live="polite" className="min-w-[32px] text-center text-base font-semibold text-[var(--text)] tabular-nums">
                    {currentValue}
                </span>

                <button
                    type="button"
                    onClick={increment}
                    disabled={isIncrementDisabled}
                    aria-label={`Increase ${label}`}
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-[var(--accent-soft)] text-[var(--text)] text-lg font-semibold flex items-center justify-center hover:opacity-85 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
                >
                    +
                </button>
            </div>
        </div>
    );
}

export default FormikNumberInput;
