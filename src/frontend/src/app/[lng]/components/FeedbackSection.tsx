"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useT } from "next-i18next/client";
import IFeedbackModel from "@/models/feedback/IFeedbackModel";
import { feedbackApi } from "@/services/feedbackService";
import { useAppSelector } from "@/hooks/redux";
import FeedbackRow from "@/app/[lng]/UI/FeedbackRow";
import AddFeedbackForm from "@/app/[lng]/UI/forms/AddFeedbackForm";
import useModal from "@/hooks/useModal";
import Modal from "@/app/[lng]/UI/Modal";
import LoginForm from "@/app/[lng]/UI/forms/LoginForm";

interface FeedbackSectionProps {
    productId: string;
    lng: string;
    initialFeedbacks?: IFeedbackModel[];
}

const FeedbackSection = ({ productId, lng, initialFeedbacks }: FeedbackSectionProps) => {
    const { t } = useT("feedback");
    const user = useAppSelector((state) => state.authSlice.user);
    const loginModal = useModal();
    const [mounted, setMounted] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    const { data: fetchedFeedbacks, isLoading } =
        feedbackApi.useGetFeedbacksByProductQuery(productId, {
            skip: !productId,
        });

    const [deleteFeedback] = feedbackApi.useDeleteFeedbackMutation();

    const feedbacks = useMemo(() => {
        if (fetchedFeedbacks !== undefined) return fetchedFeedbacks;
        return initialFeedbacks ?? [];
    }, [fetchedFeedbacks, initialFeedbacks]);

    const { averageRating, distribution } = useMemo(() => {
        const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        if (!feedbacks.length) {
            return { averageRating: 0, distribution: counts };
        }
        let sum = 0;
        for (const f of feedbacks) {
            const r = Math.min(5, Math.max(1, Math.round(f.rating || 0)));
            sum += r;
            counts[r] = (counts[r] ?? 0) + 1;
        }
        return {
            averageRating: sum / feedbacks.length,
            distribution: counts,
        };
    }, [feedbacks]);

    const handleDelete = async (id: string) => {
        setDeletingId(id);
        try {
            await deleteFeedback({ id, productId }).unwrap();
        } catch (err) {
            console.error("Failed to delete feedback:", err);
        } finally {
            setDeletingId(null);
        }
    };

    const isAdmin = Boolean(
        mounted && user?.roles?.some((r) => r.toLowerCase() === "admin")
    );

    return (
        <section className="w-full max-w-4xl mx-auto py-12 sm:py-16 px-4 sm:px-6 flex flex-col gap-8">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                <div className="flex items-center gap-3">
                    <h2 className="text-xl sm:text-2xl font-semibold text-[var(--text)] tracking-tight">
                        {t("title", "Відгуки покупців")}
                    </h2>
                    <span
                        className="px-2.5 py-0.5 rounded-full text-xs font-medium tabular-nums"
                        style={{
                            background: "var(--accent-soft)",
                            color: "var(--tag-text)",
                        }}
                    >
                        {feedbacks.length}
                    </span>
                </div>
            </div>

            {/* Rating Summary */}
            {feedbacks.length > 0 && (
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-6 items-center shadow-sm">
                    <div className="flex flex-col items-center sm:items-start gap-1.5 sm:border-r sm:border-[var(--border)] sm:pr-6">
                        <span className="text-4xl font-bold text-[var(--text)] leading-none tabular-nums">
                            {averageRating.toFixed(1)}
                        </span>
                        <div className="flex gap-0.5 mt-1">
                            {Array.from({ length: 5 }).map((_, idx) => (
                                <svg
                                    key={idx}
                                    viewBox="0 0 20 20"
                                    className={`w-4 h-4 ${
                                        idx < Math.round(averageRating)
                                            ? "fill-amber-400"
                                            : "fill-[var(--accent-soft)]"
                                    }`}
                                >
                                    <path d="M10 1l2.6 5.6 6.2.6-4.6 4.2 1.3 6.1L10 14.8 4.5 17.5l1.3-6.1L1.2 7.2l6.2-.6L10 1z" />
                                </svg>
                            ))}
                        </div>
                        <span className="text-xs text-[var(--muted)] mt-0.5">
                            {t("based_on", {
                                count: feedbacks.length,
                                defaultValue: `На основі ${feedbacks.length} відгуків`,
                            })}
                        </span>
                    </div>

                    <div className="flex flex-col gap-2">
                        {[5, 4, 3, 2, 1].map((star) => {
                            const count = distribution[star] ?? 0;
                            const percent = feedbacks.length
                                ? Math.round((count / feedbacks.length) * 100)
                                : 0;
                            return (
                                <div key={star} className="flex items-center gap-3 text-xs tabular-nums">
                                    <span className="w-8 text-right font-medium text-[var(--text)]">
                                        {star} ★
                                    </span>
                                    <div className="flex-1 h-2 rounded-full bg-[var(--accent-soft)] overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-amber-400 transition-all duration-300"
                                            style={{ width: `${percent}%` }}
                                        />
                                    </div>
                                    <span className="w-8 text-[var(--muted)]">{count}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Add Review Form or Login Prompt */}
            {mounted && user ? (
                <AddFeedbackForm productId={productId} />
            ) : (
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
                    <div className="flex flex-col gap-1">
                        <h3 className="text-base font-semibold text-[var(--text)]">
                            {t("write_review", "Залишити відгук")}
                        </h3>
                        <p className="text-sm text-[var(--muted)]">
                            {t(
                                "login_prompt",
                                "Увійдіть в акаунт, щоб залишити відгук про цей товар."
                            )}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => loginModal.openModal()}
                        style={{ background: "var(--btn)" }}
                        className="min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-medium text-white hover:opacity-90 active:scale-95 transition shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
                    >
                        {t("login_btn", "Увійти")}
                    </button>
                </div>
            )}

            {/* Reviews List */}
            {isLoading && !feedbacks.length ? (
                <div className="flex flex-col gap-4">
                    {[1, 2].map((i) => (
                        <div
                            key={i}
                            className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 animate-pulse flex flex-col gap-3"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-[var(--accent-soft)]" />
                                <div className="h-4 w-32 rounded bg-[var(--accent-soft)]" />
                            </div>
                            <div className="h-4 w-full rounded bg-[var(--accent-soft)]" />
                            <div className="h-4 w-2/3 rounded bg-[var(--accent-soft)]" />
                        </div>
                    ))}
                </div>
            ) : feedbacks.length > 0 ? (
                <div className="flex flex-col gap-4">
                    {feedbacks.map((item) => {
                        const canDelete = Boolean(
                            mounted &&
                                user &&
                                (isAdmin || user.username === item.userName)
                        );
                        return (
                            <FeedbackRow
                                key={item.id}
                                item={item}
                                lng={lng}
                                canDelete={canDelete}
                                onDelete={handleDelete}
                                isDeleting={deletingId === item.id}
                            />
                        );
                    })}
                </div>
            ) : (
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-10 text-center flex flex-col items-center gap-2">
                    <span className="text-base font-medium text-[var(--text)]">
                        {t("no_reviews_title", "Ще немає відгуків")}
                    </span>
                    <p className="text-sm text-[var(--muted)] max-w-md">
                        {t(
                            "no_reviews_subtitle",
                            "Станьте першим, хто поділиться враженнями про цей товар."
                        )}
                    </p>
                </div>
            )}

            <Modal
                isOpen={loginModal.isOpen}
                closeModal={loginModal.closeModal}
                title={t("login_btn", "Увійти")}
                size="sm"
            >
                <LoginForm closeModal={loginModal.closeModal} />
            </Modal>
        </section>
    );
};

export default FeedbackSection;
