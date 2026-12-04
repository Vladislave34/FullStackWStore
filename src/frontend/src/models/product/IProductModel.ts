import IProductVariantModel from "@/models/product/variant/IProductVariantModel";
import IFeedbackModel from "@/models/feedback/IFeedbackModel";


export default interface IProductModel {
    id: string;
    name: string;
    nameUk: string;
    description: string;
    descriptionUk: string;
    category: string;
    store: string;
    gender: string;
    genderUk: string;
    isFavourite?: boolean;
    feedbacks?: IFeedbackModel[];
    variants?: IProductVariantModel[];
}

