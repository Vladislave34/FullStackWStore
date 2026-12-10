export type TranslationRecord<T extends string = string> = Record<T, string>;

export type TranslationProps<T extends string = string> = {
    labels: TranslationRecord<T>;
};
