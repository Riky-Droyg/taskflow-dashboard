import Image from "next/image";
import testUser from "./assets/img/testUser.jpeg";
import s from "./SidebarAccount.module.css";
import type { UserAccount } from "@/types/taskflow";

type SidebarAccountProps = UserAccount & { onSignOut?: () => void | Promise<void> };

function SidebarAccount({ name, mail, url, onSignOut }: SidebarAccountProps) {
  return (
    <div className={s.account}>
      <Image
        className={s.accountImage}
        src={url ? url : testUser}
        alt="User avatar"
        width={48}
        height={48}
      />

      <div className={s.userInfo}>
        <div className={s.name}>{name}</div>
        <div className={s.mail}>{mail}</div>
      </div>
      <button
        type="button"
        onClick={() => void onSignOut?.()}
        aria-label="Sign out"
        title="Sign out"
      >
        ↗
      </button>
    </div>
  );
}

export default SidebarAccount;
