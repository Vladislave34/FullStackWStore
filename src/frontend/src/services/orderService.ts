import {createApi, fetchBaseQuery} from "@reduxjs/toolkit/query/react";

import IAddOrderModel from "@/models/order/IAddOrderModel";
import Order from "@/models/order/IOrderModel";
import { cartItemApi } from "@/services/cartItemService";
import { cartApi } from "@/services/cartService";
import { clearOrderState } from "@/store/reducers/cartItemSlice";

export const orderApi = createApi({
    reducerPath: "orderApi",
    baseQuery: fetchBaseQuery({
        baseUrl: "/api/Order/",
        prepareHeaders: (headers) => {
            const token = localStorage.getItem('accessToken');
            if (token) headers.set('Authorization', `Bearer ${token}`);
            headers.set("Content-Type", "application/json");
            return headers;
        },
    }),
    tagTypes: ["Order"],
    endpoints: (builder) => ({
        addOrder: builder.mutation<void, IAddOrderModel>({
            query: (model) => ({
                url: "AddOrder",
                method: "POST",
                body: model,
            }),
            invalidatesTags: ["Order"],
            async onQueryStarted(_, { dispatch, queryFulfilled }) {
                try {
                    await queryFulfilled;
                    dispatch(clearOrderState());
                    dispatch(cartItemApi.util.invalidateTags(["CartItem"]));
                    dispatch(cartApi.util.invalidateTags(["Cart"]));
                } catch {
                    // Handled by caller
                }
            },
        }),
        getMyOrders: builder.query<Order[], void>({
            query: ()=>({
                url: 'GetMyOrders',
                method: "GET"
            }),
            providesTags: ['Order']
        }),
        getOrdersForStore: builder.query<Order[], void>({
            query: ()=>({
                url: "GetOrdersByStore",
                method: "GET"
            }),
            providesTags: ['Order']
        }),
        updateStatus: builder.mutation<void, {id: string, status: string}>({
            query: (model)=>({
                url: `UpdateOrderStatus/${model.id}`,
                method: "PATCH",
                body: {status: model.status}
            }),
            invalidatesTags: ['Order']
        })
    }),
});