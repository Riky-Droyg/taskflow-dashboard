"use client"
import { sidebarItems } from "@/app/main.config";
import { usePathname } from "next/navigation"
import s from "./header.module.css"
import HeaderAccount from "./HeaderAccount/HeaderAccount";
import CurrentPage from "./CurrentPage/CurrentPage";
import Notification from "./Notification/Notification";
import Search from "./Search/Search";

function Header() {

    return (
        <div className={s.header}>


      
            <CurrentPage />
            <div className={s.headerActions}>
                <Search />


                <div className={s.userActions}>
                    <Notification />
                    <HeaderAccount url="" />
                </div>
            </div>
        </div>
    )
}

export default Header

