import React from 'react';
import IFeedbackModel from "@/models/feedback/IFeedbackModel";

const FeedbackRow = ({item} : {item : IFeedbackModel} ) => {

    return (
        <div

            className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 flex flex-col gap-3"
        >

            <div className="flex items-center justify-between">
                            <span className="font-semibold text-sm text-[var(--text)]">
                                {item.userName ?? "Клієнт"}
                            </span>

                {item.rating && (
                    <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                            <svg
                                key={idx}
                                viewBox="0 0 20 20"
                                className={`w-4 h-4 ${
                                    idx < item.rating!
                                        ? "fill-[var(--accent)]"
                                        : "fill-[var(--accent-soft)]"
                                }`}
                            >
                                <path d="M10 1l2.6 5.6 6.2.6-4.6 4.2 1.3 6.1L10 14.8 4.5 17.5l1.3-6.1L1.2 7.2l6.2-.6L10 1z" />
                            </svg>
                        ))}
                    </div>
                )}
            </div>


            <p className="text-sm text-[var(--muted)] leading-relaxed">
                {item.text}
            </p>


        </div>
    );
};

export default FeedbackRow;