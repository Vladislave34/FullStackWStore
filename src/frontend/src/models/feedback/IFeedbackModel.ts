export default interface IFeedbackModel {
    id: string;
    text: string;
    rating: number;
    userName: string;
    userImage?: string;
    createdAt?: string;
    images: string[];
}