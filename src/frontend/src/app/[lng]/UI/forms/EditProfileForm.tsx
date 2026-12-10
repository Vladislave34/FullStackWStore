'use client'

import { useRef } from "react";
import { Formik, Form, Field as FormikField, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useAppDispatch, useAppSelector } from "@/hooks/redux";
import { useEditProfileMutation } from "@/services/authService";
import IEditProfileModel from "@/models/auth/IEditProfileModel";
import { loginSuccess } from "@/store/reducers/authSlice";
import Image from "next/image";
import { useT } from "next-i18next/client";

const editSchema = Yup.object({
    firstName: Yup.string(),
    lastName: Yup.string(),
    username: Yup.string(),
});

const EditProfileForm = () => {
    const user = useAppSelector((state) => state.authSlice.user);
    const dispatch = useAppDispatch();
    const [editProfile, { isLoading }] = useEditProfileMutation();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { t } = useT('edit_profile_form');

    const initialValues: IEditProfileModel = {
        firstName: user?.firstName ?? "",
        lastName: user?.lastName ?? "",
        username: user?.username ?? "",
        image: null,
    };

    const handleSubmit = async (values: IEditProfileModel) => {
        try {
            const res = await editProfile(values).unwrap();
            localStorage.setItem("accessToken", res.accessToken);
            localStorage.setItem("refreshToken", res.refreshToken);
            dispatch(loginSuccess(res));
        } catch (err) {
            console.error(err);
        }
    };

    const initials = `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase() || "U";

    return (
        <Formik
            initialValues={initialValues}
            validationSchema={editSchema}
            onSubmit={handleSubmit}
        >
            {({ values, setFieldValue, isSubmitting, submitCount }) => (
                <div className="w-full max-w-2xl mx-auto py-2 sm:py-4">
                    <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 mb-4 flex items-center gap-4">
                        <div className="relative shrink-0">
                            {values.image ? (
                                <Image
                                    src={URL.createObjectURL(values.image as File)}
                                    alt="avatar"
                                    width={72}
                                    height={72}
                                    className="w-[72px] h-[72px] rounded-full object-cover border-2 border-[var(--border)]"
                                />
                            ) : user?.image ? (
                                <Image
                                    src={user.image}
                                    alt="avatar"
                                    width={72}
                                    height={72}
                                    className="w-[72px] h-[72px] rounded-full object-cover border-2 border-[var(--border)]"
                                    priority
                                    unoptimized
                                />
                            ) : (
                                <div className="w-[72px] h-[72px] rounded-full bg-[var(--accent-soft)] flex items-center justify-center text-xl font-semibold text-[var(--accent)]">
                                    {initials}
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center cursor-pointer hover:bg-[var(--accent-soft)] active:scale-95 transition shadow-xs"
                                title="Change photo"
                                aria-label="Change photo"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                    <circle cx="12" cy="13" r="4" />
                                </svg>
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    setFieldValue("image", file);
                                }}
                            />
                        </div>

                        <div className="flex-1 min-w-0">
                            <p className="m-0 font-semibold text-base text-[var(--text)] truncate">
                                {user?.firstName} {user?.lastName}
                            </p>
                            <p className="m-0 text-xs sm:text-[13px] text-[var(--muted)] break-all">
                                {user?.email}
                            </p>
                        </div>
                    </div>

                    <Form>
                        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 mb-4">
                            <p className="m-0 mb-4 text-xs sm:text-[13px] font-semibold text-[var(--text)] uppercase tracking-wider">
                                {t('personal_details')}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <InputField name="firstName" label={t('first_name')} placeholder={t('first_name')} />
                                <InputField name="username" label={t('nickname')} placeholder="username" />
                                <InputField name="lastName" label={t('last_name')} placeholder={t('last_name')} />
                            </div>
                        </div>

                        <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 sm:p-5 mb-4">
                            <p className="m-0 mb-4 text-xs sm:text-[13px] font-semibold text-[var(--text)] uppercase tracking-wider">
                                {t('email_address')}
                            </p>
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-full bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent-mid)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="2" y="4" width="20" height="16" rx="2" />
                                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                    </svg>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="m-0 text-sm text-[var(--text)] break-all">{user?.email}</p>
                                    <p className="m-0 text-xs text-[var(--muted)]">{t('primary_email')}</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                            <button
                                type="submit"
                                disabled={isLoading || isSubmitting}
                                style={{ background: "var(--btn)" }}
                                className="min-h-[44px] w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.99] transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading || isSubmitting ? t('saving_changes') : t('save_changes')}
                            </button>

                            {submitCount > 0 && !isSubmitting && !isLoading && (
                                <span className="text-xs sm:text-[13px] text-[var(--price)] flex items-center gap-1">
                                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20 6 9 17l-5-5" />
                                    </svg>
                                    ✓
                                </span>
                            )}
                        </div>
                    </Form>
                </div>
            )}
        </Formik>
    );
};

const InputField = ({
    name,
    label,
    placeholder,
}: {
    name: string;
    label: string;
    placeholder?: string;
}) => (
    <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide">
            {label}
        </label>
        <FormikField
            name={name}
            placeholder={placeholder}
            className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm text-[var(--text)] bg-[var(--bg)] border border-[var(--border)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent-mid)]"
        />
        <ErrorMessage
            name={name}
            component="p"
            className="text-[11px] text-[var(--sale)] m-0 mt-0.5"
        />
    </div>
);

export default EditProfileForm;
