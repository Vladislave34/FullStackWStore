export default interface IAddFeedbackModel {
    text: string;
    rating: number;
    productId: string;
    images?: File[];
}
