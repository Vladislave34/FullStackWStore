import ResetPasswordForm from "@/app/[lng]/UI/forms/ResetPasswordForm";

const Page = () => {
    return (
        <div className="min-h-[calc(100vh-75px)] pt-[84px] pb-8 px-4 flex items-center justify-center w-full">
            <div className="w-full max-w-md bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 shadow-xs">
                <ResetPasswordForm />
            </div>
        </div>
    );
};

export default Page;
