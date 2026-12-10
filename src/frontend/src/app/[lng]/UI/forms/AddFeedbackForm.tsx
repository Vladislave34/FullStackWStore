"use client";

import React, { useEffect, useRef, useState } from "react";
import { useT } from "next-i18next/client";
import { feedbackApi } from "@/services/feedbackService";

interface AddFeedbackFormProps {
    productId: string;
}

const MAX_IMAGES = 5;
const MAX_TEXT_LENGTH = 2000;

interface ImageAttachment {
    file: File;
    url: string;
}

const AddFeedbackForm = ({ productId }: AddFeedbackFormProps) => {
    const { t } = useT("feedback");
    const [addFeedback, { isLoading }] = feedbackApi.useAddFeedbackMutation();

    const [rating, setRating] = useState<number>(0);
    const [hoverRating, setHoverRating] = useState<number>(0);
    const [text, setText] = useState<string>("");
    const [attachments, setAttachments] = useState<ImageAttachment[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<boolean>(false);

    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const attachmentsRef = useRef<ImageAttachment[]>(attachments);

    useEffect(() => {
        attachmentsRef.current = attachments;
    }, [attachments]);

    useEffect(() => {
        return () => {
            attachmentsRef.current.forEach((item) => URL.revokeObjectURL(item.url));
        };
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const incoming = Array.from(e.target.files ?? []);
        if (!incoming.length) return;

        setError(null);
        const remaining = MAX_IMAGES - attachments.length;
        if (incoming.length > remaining) {
            setError(t("error_max_images", "Можна додати щонайбільше 5 фотографій"));
        }

        const accepted = incoming.slice(0, Math.max(0, remaining)).map((file) => ({
            file,
            url: URL.createObjectURL(file),
        }));

        if (accepted.length > 0) {
            setAttachments((prev) => [...prev, ...accepted]);
        }

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleRemoveImage = (index: number) => {
        setAttachments((prev) => {
            const target = prev[index];
            if (target) URL.revokeObjectURL(target.url);
            return prev.filter((_, i) => i !== index);
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        if (rating < 1 || rating > 5) {
            setError(t("error_rating", "Оберіть оцінку від 1 до 5 зірок"));
            return;
        }

        const trimmedText = text.trim();
        if (!trimmedText) {
            setError(t("error_text", "Напишіть текст коментаря"));
            return;
        }

        try {
            await addFeedback({
                productId,
                rating,
                text: trimmedText,
                images: attachments.map((a) => a.file),
            }).unwrap();

            attachments.forEach((item) => URL.revokeObjectURL(item.url));
            setRating(0);
            setHoverRating(0);
            setText("");
            setAttachments([]);
            setSuccess(true);
        } catch (err: unknown) {
            const apiError = err as {
                data?: {
                    errors?: Record<string, string[]>;
                    error?: string;
                };
            };
            const firstValidationError = apiError?.data?.errors
                ? Object.values(apiError.data.errors).flat()[0]
                : undefined;
            setError(
                firstValidationError ||
                    apiError?.data?.error ||
                    t("error_generic", "Не вдалося надіслати відгук. Спробуйте ще раз.")
            );
        }
    };

    const activeRating = hoverRating || rating;
    const ratingLabels: Record<number, string> = {
        1: t("rating_1", "Жахливо"),
        2: t("rating_2", "Погано"),
        3: t("rating_3", "Нормально"),
        4: t("rating_4", "Добре"),
        5: t("rating_5", "Відмінно"),
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 flex flex-col gap-5 shadow-sm"
        >
            <h3 className="text-base sm:text-lg font-semibold text-[var(--text)]">
                {t("write_review", "Залишити відгук")}
            </h3>

            {/* Star Rating */}
            <div className="flex flex-col gap-2">
                <label className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                    {t("your_rating", "Ваша оцінка")}
                </label>
                <div className="flex items-center gap-3">
                    <div
                        className="flex items-center gap-1"
                        onMouseLeave={() => setHoverRating(0)}
                    >
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => {
                                    setRating(star);
                                    setError(null);
                                    setSuccess(false);
                                }}
                                onMouseEnter={() => setHoverRating(star)}
                                aria-label={`${star} / 5`}
                                className="min-w-[44px] min-h-[44px] flex items-center justify-center transition-transform hover:scale-110 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)] rounded-lg cursor-pointer"
                            >
                                <svg
                                    viewBox="0 0 20 20"
                                    className={`w-7 h-7 transition-colors ${
                                        star <= activeRating
                                            ? "fill-amber-400"
                                            : "fill-[var(--accent-soft)]"
                                    }`}
                                >
                                    <path d="M10 1l2.6 5.6 6.2.6-4.6 4.2 1.3 6.1L10 14.8 4.5 17.5l1.3-6.1L1.2 7.2l6.2-.6L10 1z" />
                                </svg>
                            </button>
                        ))}
                    </div>
                    {activeRating > 0 && (
                        <span className="text-sm font-medium text-[var(--text)]">
                            {ratingLabels[activeRating]}
                        </span>
                    )}
                </div>
            </div>

            {/* Textarea */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                    <label
                        htmlFor="feedback-text"
                        className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]"
                    >
                        {t("your_comment", "Ваш коментар")}
                    </label>
                    <span className="text-xs text-[var(--muted)] tabular-nums">
                        {text.length}/{MAX_TEXT_LENGTH}
                    </span>
                </div>
                <textarea
                    id="feedback-text"
                    value={text}
                    maxLength={MAX_TEXT_LENGTH}
                    onChange={(e) => {
                        setText(e.target.value);
                        if (error) setError(null);
                        if (success) setSuccess(false);
                    }}
                    placeholder={t(
                        "comment_placeholder",
                        "Поділіться враженнями про якість, розмір, матеріал..."
                    )}
                    rows={4}
                    className="w-full rounded-xl bg-[var(--bg)] border border-[var(--border)] px-4 py-3 text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] transition-colors resize-y min-h-[110px]"
                />
            </div>

            {/* Image Upload */}
            <div className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                    {t("add_photos", "Додати фото (необов'язково, до 5)")}
                </span>

                <div className="flex flex-wrap items-center gap-3">
                    {attachments.map((item, idx) => (
                        <div key={item.url} className="relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={item.url}
                                alt={`upload-preview-${idx}`}
                                className="w-16 h-16 rounded-xl object-cover border border-[var(--border)]"
                            />
                            <button
                                type="button"
                                onClick={() => handleRemoveImage(idx)}
                                aria-label="Remove image"
                                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center hover:bg-red-700 transition-colors cursor-pointer"
                            >
                                ×
                            </button>
                        </div>
                    ))}

                    {attachments.length < MAX_IMAGES && (
                        <label className="h-16 px-4 rounded-xl border border-dashed border-[var(--border)] hover:border-[var(--accent)] bg-[var(--bg)] flex items-center gap-2 text-xs text-[var(--muted)] hover:text-[var(--text)] transition-colors cursor-pointer">
                            <span className="text-base leading-none">+</span>
                            <span>{t("choose_photos", "Натисніть, щоб обрати фото")}</span>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </label>
                    )}
                </div>
            </div>

            {/* Alerts */}
            {error && (
                <div className="rounded-xl px-4 py-3 text-sm bg-red-500/10 border border-red-500/20 text-red-500">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-xl px-4 py-3 text-sm bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                    {t("success", "Дякуємо! Ваш відгук успішно додано.")}
                </div>
            )}

            {/* Submit */}
            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={isLoading}
                    style={{ background: "var(--btn)" }}
                    className="min-h-[44px] w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-medium text-white hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
                >
                    {isLoading
                        ? t("submitting", "Публікація...")
                        : t("submit", "Опублікувати відгук")}
                </button>
            </div>
        </form>
    );
};

export default AddFeedbackForm;
