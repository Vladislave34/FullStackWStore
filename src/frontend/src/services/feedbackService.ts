import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import IFeedbackModel from "@/models/feedback/IFeedbackModel";
import IAddFeedbackModel from "@/models/feedback/IAddFeedbackModel";
import { productApi } from "@/services/productService";

export const feedbackApi = createApi({
    reducerPath: "feedbackApi",
    baseQuery: fetchBaseQuery({
        baseUrl: "/api/Feedback",
        prepareHeaders: (headers) => {
            const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
            if (token) headers.set("Authorization", `Bearer ${token}`);
            return headers;
        },
    }),
    tagTypes: ["Feedback"],
    endpoints: (build) => ({
        getFeedbacksByProduct: build.query<IFeedbackModel[], string>({
            query: (productId) => ({
                url: `/GetFeedbacksByProduct/${productId}`,
                method: "GET",
            }),
            providesTags: (_result, _error, productId) => [{ type: "Feedback", id: productId }],
        }),
        addFeedback: build.mutation<void, IAddFeedbackModel>({
            query: (model) => {
                const formData = new FormData();
                formData.append("text", model.text);
                formData.append("rating", String(model.rating));
                formData.append("productId", model.productId);
                if (model.images?.length) {
                    model.images.forEach((file) => formData.append("images", file));
                }
                return {
                    url: "/AddFeedback",
                    method: "POST",
                    body: formData,
                };
            },
            invalidatesTags: (_result, _error, arg) => [{ type: "Feedback", id: arg.productId }],
            async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
                try {
                    await queryFulfilled;
                    dispatch(productApi.util.invalidateTags(["Product"]));
                } catch {
                    // handled by component
                }
            },
        }),
        deleteFeedback: build.mutation<void, { id: string; productId: string }>({
            query: ({ id }) => ({
                url: `/DeleteFeedback/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: (_result, _error, arg) => [{ type: "Feedback", id: arg.productId }],
            async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
                try {
                    await queryFulfilled;
                    dispatch(productApi.util.invalidateTags(["Product"]));
                } catch {
                    // handled by component
                }
            },
        }),
    }),
});
