import { useFormik, FormikProvider, Form, type FormikValues } from "formik";
import * as Yup from "yup";
import type { ReactElement, ReactNode } from "react";

interface UniversalFormProps<T extends FormikValues> {
    initialValues: T;
    validationSchema: Yup.AnyObjectSchema;
    onSubmit: (values: T) => void;
    children: ReactNode;
    title?: string;
    subtitle?: string;
    submitLabel?: string;
}

const UniversalForm = <T extends FormikValues>({
    initialValues,
    validationSchema,
    onSubmit,
    children,
    title,
    subtitle,
    submitLabel = "Підтвердити",
}: UniversalFormProps<T>): ReactElement => {
    const formik = useFormik<T>({
        initialValues,
        validationSchema,
        onSubmit,
    });

    return (
        <FormikProvider value={formik}>
            {title && (
                <div className="mb-4">
                    <h2 className="text-xl font-semibold tracking-tight text-[var(--logo-text)]">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">{subtitle}</p>
                    )}
                </div>
            )}

            <Form className="flex flex-col gap-3">
                {children}

                <button
                    type="submit"
                    disabled={formik.isSubmitting}
                    className="
                        w-full mt-2 min-h-[46px]
                        rounded-xl
                        bg-[var(--button-bg)]
                        py-3 px-4
                        cursor-pointer
                        text-sm font-semibold
                        text-[var(--button-text)]
                        hover:opacity-90
                        active:scale-[0.99]
                        disabled:opacity-50 disabled:cursor-not-allowed
                        transition-all
                        focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]
                    "
                >
                    {submitLabel}
                </button>
            </Form>
        </FormikProvider>
    );
};

export default UniversalForm;
