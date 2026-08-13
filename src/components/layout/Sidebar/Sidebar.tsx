"use client";
import { useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import s from "./Sidebar.module.css";
import SidebarItem from "./SidebarItem/SidebarItem";
import { sidebarItems } from "@/config/navigation";
function Sidebar({
  projects,
  activeProjectId,
}: {
  projects: Array<{ id: string; name: string; color: string }>;
  activeProjectId: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const requestedProjectId = searchParams.get("project");
  const visibleProjectId =
    requestedProjectId === "All" || projects.some(({ id }) => id === requestedProjectId)
      ? requestedProjectId
      : activeProjectId;
  const currentProject = projects.find(({ id }) => id === visibleProjectId);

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

        <div className={s.currentProject} aria-label="Current project">
          <span className={s.currentProjectLabel}>Current project</span>
          <span className={s.currentProjectValue}>
            {currentProject ? (
              <i style={{ backgroundColor: currentProject.color }} aria-hidden="true" />
            ) : null}
            <strong title={currentProject?.name ?? "All projects"}>
              {currentProject?.name ?? "All projects"}
            </strong>
          </span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
