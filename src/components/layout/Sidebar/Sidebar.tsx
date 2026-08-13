"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import s from "./Sidebar.module.css";
import SidebarItem from "./SidebarItem/SidebarItem";
import SidebarAccount from "./SidebarAccount/SidebarAccount";
import { sidebarItems } from "@/config/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
function Sidebar() {
  const router = useRouter();
  const { user } = useAuth();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const itemsMenu = sidebarItems.map((el) => (
    <SidebarItem
      key={el.href}
      text={el.title}
      href={el.href}
      isActive={pathname === el.href}
      onNavigate={() => setIsMenuOpen(false)}
    />
  ));

  return (
    <aside className={`${s.sidebar} ${isMenuOpen ? s.sidebarOpen : ""}`}>
      <div className={s.topRow}>
        <div className={s.logo}>
          <svg width="131" height="28" aria-hidden="true">
            <use href="/icons/sprite.svg#logo" />
          </svg>
        </div>

        <button
          className={s.menuButton}
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((current) => !current)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <div className={s.navigationContent}>
        <nav className={s.items} aria-label="Main navigation">
          {itemsMenu}
        </nav>

        <div className={s.upgradeCard}>
          <h2>Upgrade to Pro</h2>
          <p>Unlock all features and boost your productivity.</p>
          <button
            type="button"
            onClick={() =>
              window.alert("The Pro plan will become available after billing is connected.")
            }
          >
            Upgrade Now
          </button>
        </div>

        <SidebarAccount
          name={user.name}
          mail={user.mail}
          url={user.url}
          onSignOut={async () => {
            await authClient.signOut();
            router.push("/login");
            router.refresh();
          }}
        />
      </div>
    </aside>
  );
}

export default Sidebar;
