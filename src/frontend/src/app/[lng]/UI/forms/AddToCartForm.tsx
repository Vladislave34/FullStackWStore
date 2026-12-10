import * as Yup from "yup";
import IAddCartItemModel from "@/models/cartitem/IAddCartItemModel";
import { cartApi } from "@/services/cartService";
import UniversalForm from "@/app/[lng]/UI/forms/abstract/UniversalForm";
import FormikNumberInput from "@/app/[lng]/UI/forms/inputs/FormikNumberInput";
import { cartItemApi } from "@/services/cartItemService";
import { useT } from "next-i18next/client";

const schema = Yup.object({
    quantity: Yup.number().min(1, "Мінімум 1").required(),
});

const AddToCartForm = ({
    productVariantId,
    price,
    closeModal,
}: {
    productVariantId: string;
    price: number;
    closeModal: () => void;
}) => {
    const { t } = useT("filter");
    const [addToCart] = cartItemApi.useAddToCartMutation();
    const { data: hasCart } = cartApi.useHasCartQuery();
    const { data: cart } = cartApi.useGetCartByUserQuery(undefined, { skip: !hasCart });

    const initialValues: IAddCartItemModel = {
        cartId: "",
        productVariantId,
        quantity: 1,
        price,
    };

    const handleSubmit = async (values: IAddCartItemModel) => {
        const val: IAddCartItemModel = {
            cartId: values.cartId ?? '',
            productVariantId: values.productVariantId,
            quantity: values.quantity,
            price: price * values.quantity,
        };

        if (hasCart && cart) {
            val.cartId = cart.id;
            await addToCart(val).unwrap();
        }
        closeModal();
    };

    return (
        <UniversalForm
            initialValues={initialValues}
            onSubmit={handleSubmit}
            validationSchema={schema}
            subtitle={t("add_to_cart_subtitle")}
            submitLabel={t("add_to_cart")}
        >
            <FormikNumberInput name="quantity" label={t("quantity")} />
        </UniversalForm>
    );
};

export default AddToCartForm;
