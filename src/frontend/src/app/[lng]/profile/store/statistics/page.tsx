import IncomeAreaChart from "@/app/[lng]/UI/IncomeAreaChart";
import CategoryIncomeChart from "@/app/[lng]/UI/CategoryIncomeChart";

const Page = async ({ params }: { params: Promise<{ lng: string }> }) => {
    const { lng } = await params;
    return (
        <div className="p-4 sm:p-6 lg:p-8 flex flex-col gap-4 sm:gap-6 min-h-[calc(100vh-75px)] w-full">
            <IncomeAreaChart />
            <CategoryIncomeChart lng={lng} />
        </div>
    );
};

export default Page;
