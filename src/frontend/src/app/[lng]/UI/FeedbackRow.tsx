"use client";

import React, { useState } from "react";
import { useT } from "next-i18next/client";
import IFeedbackModel from "@/models/feedback/IFeedbackModel";
import Modal from "@/app/[lng]/UI/Modal";

interface FeedbackRowProps {
    item: IFeedbackModel;
    lng: string;
    canDelete?: boolean;
    onDelete?: (id: string) => void;
    isDeleting?: boolean;
}

const formatDate = (dateStr: string | undefined, lng: string): string | null => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime()) || date.getFullYear() <= 1970) return null;
    return new Intl.DateTimeFormat(lng === "en" ? "en-US" : "uk-UA", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(date);
};

const getInitials = (name: string): string => {
    const trimmed = name.trim();
    if (!trimmed) return "U";
    const parts = trimmed.split(/\s+/);
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return trimmed.slice(0, 2).toUpperCase();
};

const FeedbackRow = ({ item, lng, canDelete, onDelete, isDeleting }: FeedbackRowProps) => {
    const { t } = useT("feedback");
    const [avatarFailed, setAvatarFailed] = useState(false);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    const displayName = item.userName || t("client", "Клієнт");
    const formattedDate = formatDate(item.createdAt, lng);
    const images = item.images ?? [];

    return (
        <>
            <article className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 flex flex-col gap-3.5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        {item.userImage && !avatarFailed ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={item.userImage}
                                alt={displayName}
                                onError={() => setAvatarFailed(true)}
                                className="w-10 h-10 rounded-full object-cover border border-[var(--border)] shrink-0"
                            />
                        ) : (
                            <div
                                className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                                style={{
                                    background: "var(--accent-soft)",
                                    color: "var(--accent)",
                                }}
                            >
                                {getInitials(displayName)}
                            </div>
                        )}

                        <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-sm text-[var(--text)] truncate">
                                {displayName}
                            </span>
                            {formattedDate && (
                                <span className="text-xs text-[var(--muted)]">
                                    {formattedDate}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {item.rating > 0 && (
                            <div
                                className="flex items-center gap-1"
                                aria-label={`${item.rating} / 5`}
                            >
                                <div className="flex gap-0.5">
                                    {Array.from({ length: 5 }).map((_, idx) => (
                                        <svg
                                            key={idx}
                                            viewBox="0 0 20 20"
                                            className={`w-4 h-4 ${
                                                idx < item.rating
                                                    ? "fill-amber-400"
                                                    : "fill-[var(--accent-soft)]"
                                            }`}
                                        >
                                            <path d="M10 1l2.6 5.6 6.2.6-4.6 4.2 1.3 6.1L10 14.8 4.5 17.5l1.3-6.1L1.2 7.2l6.2-.6L10 1z" />
                                        </svg>
                                    ))}
                                </div>
                                <span className="text-xs font-medium text-[var(--muted)] ml-1">
                                    {item.rating}/5
                                </span>
                            </div>
                        )}

                        {canDelete && onDelete && (
                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => onDelete(item.id)}
                                className="text-xs text-[var(--muted)] hover:text-red-500 transition-colors disabled:opacity-50 cursor-pointer"
                            >
                                {isDeleting ? t("deleting", "Видалення...") : t("delete", "Видалити")}
                            </button>
                        )}
                    </div>
                </div>

                <p className="text-sm sm:text-[15px] text-[var(--text)] leading-relaxed whitespace-pre-line break-words">
                    {item.text}
                </p>

                {images.length > 0 && (
                    <div className="flex flex-wrap gap-2.5 pt-1">
                        {images.map((src, idx) => (
                            <button
                                key={`${src}-${idx}`}
                                type="button"
                                onClick={() => setPreviewImage(src)}
                                className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-[var(--border)] hover:opacity-85 transition-opacity cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={src}
                                    alt={`${displayName} photo ${idx + 1}`}
                                    className="w-full h-full object-cover"
                                />
                            </button>
                        ))}
                    </div>
                )}
            </article>

            <Modal
                isOpen={!!previewImage}
                closeModal={() => setPreviewImage(null)}
                size="lg"
            >
                {previewImage && (
                    <div className="flex items-center justify-center pt-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={previewImage}
                            alt="Review photo"
                            className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain"
                        />
                    </div>
                )}
            </Modal>
        </>
    );
};

export default FeedbackRow;
