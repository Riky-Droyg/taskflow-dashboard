import s from "./CurrentPage.module.css"
import { usePathname } from "next/navigation";
import { sidebarItems } from "@/app/main.config";



function CurrentPage() {
    const pathname = usePathname();
    const findCurrentPage = sidebarItems.find((el) => {
        return pathname === el.href
    })
    const currentPage = findCurrentPage?.title

    return (
        <div className={s.currentPage}>{currentPage}</div>

    )
}

export default CurrentPage