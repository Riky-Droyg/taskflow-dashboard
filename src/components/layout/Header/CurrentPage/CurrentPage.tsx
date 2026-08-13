import s from "./CurrentPage.module.css";
import { usePathname } from "next/navigation";
import { sidebarItems } from "@/config/navigation";

function CurrentPage() {
  const pathname = usePathname();
  const findCurrentPage = sidebarItems.find((el) => {
    return pathname === el.href;
  });
  const currentPage = findCurrentPage?.title;

  return <h1 className={s.currentPage}>{currentPage}</h1>;
}

export default CurrentPage;
