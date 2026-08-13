"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import s from "./header.module.css";
import HeaderAccount from "./HeaderAccount/HeaderAccount";
import CurrentPage from "./CurrentPage/CurrentPage";
import Notification from "./Notification/Notification";
import Search from "./Search/Search";

function Header() {
  const pathname = usePathname();
  const [menuState, setMenuState] = useState<{
    pathname: string;
    menu: "notifications" | "account" | null;
  }>({ pathname, menu: null });
  const openMenu = menuState.pathname === pathname ? menuState.menu : null;
  const setOpenMenu = (menu: "notifications" | "account" | null) =>
    setMenuState({ pathname, menu });

  return (
    <header className={s.header}>
      <CurrentPage />
      <div className={s.headerActions}>
        <Search />

        <div className={s.userActions}>
          <Notification
            isOpen={openMenu === "notifications"}
            onToggle={() => setOpenMenu(openMenu === "notifications" ? null : "notifications")}
            onClose={() => setOpenMenu(null)}
          />
          <HeaderAccount
            isOpen={openMenu === "account"}
            onToggle={() => setOpenMenu(openMenu === "account" ? null : "account")}
            onClose={() => setOpenMenu(null)}
          />
        </div>
      </div>
    </header>
  );
}

export default Header;
