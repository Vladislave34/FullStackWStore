import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { logout } from "@/store/reducers/authSlice";

type cartItemProps = {
    cartItemIds: string[];
};

const initialState: cartItemProps = {
    cartItemIds: [],
};

const cartItemSlice = createSlice({
    name: 'cartItem',
    initialState,
    reducers: {
        addToOrder: (state, action: PayloadAction<string>) => {
            if (!state.cartItemIds.includes(action.payload)) {
                state.cartItemIds.push(action.payload);
            }
        },
        deleteFromOrder: (state, action: PayloadAction<string>) => {
            state.cartItemIds = state.cartItemIds.filter((x) => x !== action.payload);
        },
        syncCartItemIds: (state, action: PayloadAction<string[]>) => {
            const validSet = new Set(action.payload);
            state.cartItemIds = state.cartItemIds.filter((id) => validSet.has(id));
        },
        clearOrderState(state) {
            state.cartItemIds = [];
        },
    },
    extraReducers: (builder) => {
        builder.addCase(logout, (state) => {
            state.cartItemIds = [];
        });
    },
});

export const { addToOrder, deleteFromOrder, syncCartItemIds, clearOrderState } = cartItemSlice.actions;
export default cartItemSlice.reducer;
