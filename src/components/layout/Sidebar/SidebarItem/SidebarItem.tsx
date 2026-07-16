
import Link from "next/link"
import s from "./SidebarItem.module.css"

interface SidebarItemProps {
    text: string;
    href: string;
    isActive: boolean;
}

function SidebarItem({ text, href, isActive }: SidebarItemProps) {
    return (
        <Link href={href} className={`${s.SidebarItem} ${isActive ? s.SidebarItemActive : ""}`}>
            {text}
        </Link>
    )
}
export default SidebarItem