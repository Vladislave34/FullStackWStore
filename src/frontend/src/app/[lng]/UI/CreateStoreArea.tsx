'use client'

import useModal from "@/hooks/useModal";
import Modal from "@/app/[lng]/UI/Modal";
import CreateStoreForm from "@/app/[lng]/UI/forms/CreateStoreForm";
import { useT } from "next-i18next/client";

const CreateStoreArea = () => {
    const modal = useModal();
    const { t } = useT('create_store');

    return (
        <>
            <div className="flex flex-col gap-5 p-5 sm:p-8 w-full max-w-xl rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-xs">
                <div className="flex flex-row items-center gap-3">
                    <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[var(--tag-text)]">
                        {t('seller_platform')}
                    </span>
                    <div className="flex-1 h-px bg-[var(--border)]" />
                </div>

                <div className="flex flex-col justify-start text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--accent)] border-b border-[var(--border)] pb-4 leading-tight">
                    <div>{t('title_1')}</div>
                    <div>{t('title_2')}</div>
                    <div className="text-[var(--muted)]">{t('title_3')}</div>
                </div>

                <p className="text-[var(--tag-text)] text-sm sm:text-base leading-relaxed">
                    {t('description')}
                </p>

                <div>
                    <button
                        type="button"
                        style={{ background: "var(--btn)" }}
                        className="min-h-[44px] w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-semibold text-white hover:opacity-90 active:scale-[0.99] transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-mid)]"
                        onClick={() => modal.openModal()}
                    >
                        {t('create_store')}
                    </button>
                </div>
            </div>

            <Modal title={t('create_store')} isOpen={modal.isOpen} closeModal={modal.closeModal}>
                <CreateStoreForm closeModal={modal.closeModal} />
            </Modal>
        </>
    );
};

export default CreateStoreArea;
