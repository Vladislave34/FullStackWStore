"use client"
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { favouriteApi } from "@/services/favouriteService";
import type { MouseEvent } from "react";

const LikeLabel = ({ id }: { id: string }) => {
    const { data, isLoading: isLoading_ } = favouriteApi.useIsFavouriteQuery(id);
    const [addFavourite, { isLoading: isAdding }] = favouriteApi.useAddFavouritesMutation();
    const [removeFavourite, { isLoading: isRemoving }] = favouriteApi.useRemoveFavouritesMutation();
    const isLoading = isAdding || isRemoving || isLoading_;

    const handleToggle = async (e: MouseEvent) => {
        e.stopPropagation();
        try {
            if (data) {
                await removeFavourite(id).unwrap();
            } else {
                await addFavourite(id).unwrap();
            }
        } catch (err) {
            console.error("Favourite toggle failed:", err);
        }
    };

    if (isLoading_) return null;

    return (
        <button
            type="button"
            aria-label="Toggle favourite"
            disabled={isLoading}
            className="absolute top-2 right-2 min-w-[44px] min-h-[44px] flex items-center justify-center bg-[var(--surface)]/90 backdrop-blur-xs border border-[var(--border)] rounded-xl shadow-xs hover:scale-105 active:scale-95 transition disabled:opacity-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
            onClick={handleToggle}
        >
            {data ? (
                <FaHeart className="text-lg text-rose-500" />
            ) : (
                <FaRegHeart className="text-lg text-[var(--text)]" />
            )}
        </button>
    );
};

export default LikeLabel;
