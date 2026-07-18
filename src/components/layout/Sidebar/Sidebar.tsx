"use client";
import { usePathname } from "next/navigation";
import s from "./Sidebar.module.css"
import SidebarItem from "./SidebarItem/SidebarItem"
import SidebarAccount from "./SidebarAccount/SidebarAccount";
import { sidebarItems, testDataAccount,  } from "@/app/main.config";





function Sidebar() {
    const pathname = usePathname();
    const itemsMenu = sidebarItems.map(el => (
        (<SidebarItem
            key={el.href}
            text={el.title}
            href={el.href}
            isActive={pathname === el.href}
        />
        )
    ))
    return (
        <aside className={s.sidebar}>
            <div>
                <div className={s.logo}>
                    <svg width="131" height="28" aria-hidden="true">
                        <use href="/icons/sprite.svg#logo" />
                    </svg>
                </div>

                <div className={s.items}>
                    {itemsMenu}
                </div>
            </div>

            <SidebarAccount name={testDataAccount.name} mail={testDataAccount.mail} />

        </aside>
    )
}
export default Sidebar