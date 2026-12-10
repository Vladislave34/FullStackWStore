import { PaginationItem } from "@/app/[lng]/UI/PaginationItem";

const Pagination = ({ nums, currentPage }: { nums: number[]; currentPage: number }) => {
    if (!nums.length) return null;
    return (
        <nav aria-label="Pagination" className="mt-4 flex flex-wrap justify-center gap-2">
            {nums.map((num: number) => (
                <PaginationItem key={num} num={num} currentPage={currentPage} />
            ))}
        </nav>
    );
};

export default Pagination;
