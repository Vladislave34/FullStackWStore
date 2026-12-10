'use client'

import { useRef, useState } from "react";
import { Formik, Form, Field as FormikField, ErrorMessage } from "formik";
import * as Yup from "yup";
import Image from "next/image";
import IEditStoreModel from "@/models/store/IEditStoreModel";
import { useT } from "next-i18next/client";

interface StoreItemModel {
    id: string;
    name: string;
    description: string;
    images: string[];
}

const storeSchema = Yup.object({
    name: Yup.string().required("Назва обов'язкова"),
    description: Yup.string().required("Опис обов'язковий"),
});

interface Props {
    store?: StoreItemModel;
    onSubmit: (values: IEditStoreModel) => Promise<void>;
    isLoading?: boolean;
}

const EditStoreForm = ({ store, onSubmit, isLoading }: Props) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const { t } = useT('edit_store_form');
    const [existingImages, setExistingImages] = useState<string[]>(store?.images ?? []);

    const initialValues: IEditStoreModel = {
        id: store?.id,
        name: store?.name ?? "",
        description: store?.description ?? "",
        images: [],
    };

    const buildPreviewUrls = (newFiles: File[]) => [
        ...existingImages,
        ...newFiles.map((f) => URL.createObjectURL(f)),
    ];

    const removeImage = (
        index: number,
        newFiles: File[],
        setFieldValue: (field: string, value: unknown) => void
    ) => {
        const existingCount = existingImages.length;

        if (index < existingCount) {
            const updated = existingImages.filter((_, i) => i !== index);
            setExistingImages(updated);
        } else {
            const fileIndex = index - existingCount;
            const updated = newFiles.filter((_, i) => i !== fileIndex);
            setFieldValue("images", updated);
        }

        setActiveIndex((prev) => {
            const newTotal = existingImages.length + newFiles.length - 1;
            return prev >= newTotal ? Math.max(newTotal - 1, 0) : prev;
        });
    };

    return (
        <Formik
            initialValues={initialValues}
            validationSchema={storeSchema}
            onSubmit={async (values) => {
                const existingFiles = await Promise.all(
                    existingImages.map(async (url, i) => {
                        try {
                            const res = await fetch(url);
                            if (!res.ok) throw new Error(`HTTP ${res.status}`);
                            const blob = await res.blob();
                            const ext = blob.type.split("/")[1] ?? "webp";
                            return new File([blob], `existing_${i}.${ext}`, { type: blob.type });
                        } catch (e) {
                            console.warn(`Не вдалося завантажити фото ${i}:`, e);
                            return null;
                        }
                    })
                );

                const validExisting = existingFiles.filter((f): f is File => f !== null);

                await onSubmit({
                    ...values,
                    images: [...validExisting, ...values.images],
                });
            }}
        >
            {({ values, setFieldValue, isSubmitting, submitCount }) => {
                const previewUrls = buildPreviewUrls(values.images);
                const total = previewUrls.length;
                const safeIndex = Math.min(activeIndex, Math.max(total - 1, 0));

                const prev = () => setActiveIndex((i) => (i - 1 + total) % total);
                const next = () => setActiveIndex((i) => (i + 1) % total);

                return (
                    <div className="w-full max-w-5xl mx-auto">
                        <Form className="h-full">
                            <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-stretch h-full">
                                <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 w-full lg:w-[55%]">
                                    <p className="m-0 mb-4 text-xs sm:text-[13px] font-semibold text-[var(--text)] uppercase tracking-wider">
                                        {t('store_images')}
                                    </p>

                                    {total > 0 ? (
                                        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[var(--bg)] mb-3">
                                            <Image
                                                src={previewUrls[safeIndex]}
                                                alt={`store image ${safeIndex + 1}`}
                                                fill
                                                className="object-cover"
                                                unoptimized
                                            />

                                            <button
                                                type="button"
                                                onClick={() => removeImage(safeIndex, values.images, setFieldValue)}
                                                className="absolute top-2 left-2 min-w-[36px] min-h-[36px] rounded-full bg-black/55 hover:bg-red-500/90 text-white flex items-center justify-center transition-colors cursor-pointer"
                                                aria-label="Remove photo"
                                            >
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M18 6 6 18M6 6l12 12" />
                                                </svg>
                                            </button>

                                            {total > 1 && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={prev}
                                                        aria-label="Previous photo"
                                                        className="absolute left-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
                                                    >
                                                        ‹
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={next}
                                                        aria-label="Next photo"
                                                        className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors cursor-pointer"
                                                    >
                                                        ›
                                                    </button>

                                                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                                                        {previewUrls.map((_, i) => (
                                                            <button
                                                                key={i}
                                                                type="button"
                                                                onClick={() => setActiveIndex(i)}
                                                                className={`h-1.5 rounded-full transition-all ${
                                                                    i === safeIndex ? "bg-white w-4" : "bg-white/50 w-1.5"
                                                                }`}
                                                            />
                                                        ))}
                                                    </div>
                                                </>
                                            )}

                                            <span className="absolute top-2 right-2 text-[11px] text-white bg-black/45 px-2 py-0.5 rounded-full tabular-nums">
                                                {safeIndex + 1} / {total}
                                            </span>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className="w-full aspect-video rounded-xl border-2 border-dashed border-[var(--border)] flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-blue-500/40 hover:bg-blue-500/5 transition-colors mb-3 p-4 text-center"
                                        >
                                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                                <circle cx="8.5" cy="8.5" r="1.5" />
                                                <path d="m21 15-5-5L5 21" />
                                            </svg>
                                            <span className="text-xs sm:text-[13px] text-[var(--muted)]">
                                                + {t('store_images')}
                                            </span>
                                        </div>
                                    )}

                                    {total > 0 && (
                                        <div className="flex gap-2.5 flex-wrap">
                                            {previewUrls.map((url, i) => (
                                                <div key={i} className="relative group">
                                                    <button
                                                        type="button"
                                                        onClick={() => setActiveIndex(i)}
                                                        className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                                                            i === safeIndex
                                                                ? "border-blue-500"
                                                                : "border-[var(--border)] opacity-65 hover:opacity-100"
                                                        }`}
                                                    >
                                                        <Image src={url} alt="" fill className="object-cover" unoptimized />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        aria-label="Remove image"
                                                        onClick={() => removeImage(i, values.images, setFieldValue)}
                                                        className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-red-500 text-white items-center justify-center flex lg:hidden lg:group-hover:flex transition-all shadow-xs z-10 cursor-pointer"
                                                    >
                                                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M18 6 6 18M6 6l12 12" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            ))}

                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="w-16 h-16 rounded-xl border-2 border-dashed border-[var(--border)] flex items-center justify-center text-[var(--muted)] text-xl hover:border-blue-500/40 hover:bg-blue-500/5 transition-colors cursor-pointer"
                                            >
                                                +
                                            </button>
                                        </div>
                                    )}

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        className="hidden"
                                        onChange={(e) => {
                                            const files = Array.from(e.target.files ?? []);
                                            if (!files.length) return;
                                            const updated = [...values.images, ...files];
                                            setFieldValue("images", updated);
                                            setActiveIndex(existingImages.length + updated.length - 1);
                                            e.target.value = "";
                                        }}
                                    />
                                </div>

                                {/* Store Info + Save */}
                                <div className="flex flex-col gap-4 w-full lg:w-[45%]">
                                    <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 flex-1">
                                        <p className="m-0 mb-4 text-xs sm:text-[13px] font-semibold text-[var(--text)] uppercase tracking-wider">
                                            {t('store_info')}
                                        </p>
                                        <div className="flex flex-col gap-4 h-full">
                                            <InputField name="name" label={t('name')} placeholder={t('name')} />

                                            <div className="flex flex-col gap-1.5 flex-1">
                                                <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
                                                    {t('description')}
                                                </label>
                                                <FormikField
                                                    as="textarea"
                                                    name="description"
                                                    placeholder={t('description')}
                                                    className="px-3.5 py-2.5 rounded-xl text-sm text-[var(--text)] bg-[var(--bg)] border border-[var(--border)] outline-none transition-colors resize-y placeholder:text-[var(--muted)] focus:border-[var(--accent-mid)] w-full flex min-h-[180px] lg:min-h-[260px]"
                                                />
                                                <ErrorMessage
                                                    name="description"
                                                    component="p"
                                                    className="text-[11px] text-[var(--sale)] m-0 mt-0.5"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                        <button
                                            type="submit"
                                            disabled={isLoading || isSubmitting}
                                            style={{ background: "var(--btn)" }}
                                            className="min-h-[44px] w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.99] transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isLoading || isSubmitting ? t('saving_changes') : t('save_changes')}
                                        </button>

                                        {submitCount > 0 && !isSubmitting && !isLoading && (
                                            <span className="text-xs sm:text-[13px] text-[var(--price)] flex items-center gap-1">
                                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M20 6 9 17l-5-5" />
                                                </svg>
                                                {t('saved')}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Form>
                    </div>
                );
            }}
        </Formik>
    );
};

const InputField = ({ name, label, placeholder }: { name: string; label: string; placeholder?: string }) => (
    <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
            {label}
        </label>
        <FormikField
            name={name}
            placeholder={placeholder}
            className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm text-[var(--text)] bg-[var(--bg)] border border-[var(--border)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent-mid)]"
        />
        <ErrorMessage name={name} component="p" className="text-[11px] text-[var(--sale)] m-0 mt-0.5" />
    </div>
);

export default EditStoreForm;
