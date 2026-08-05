
import Link from "next/link"
import s from "./SidebarItem.module.css"

interface SidebarItemProps {
    text: string;
    href: string;
    isActive: boolean;
    onNavigate?: () => void;
}

function SidebarItem({ text, href, isActive, onNavigate }: SidebarItemProps) {
    return (
        <Link
            href={href}
            className={`${s.SidebarItem} ${isActive ? s.SidebarItemActive : ""}`}
            onClick={onNavigate}
        >
            {text}
        </Link>
    )
}
export default SidebarItem
