import Image from "next/image"
import testUser from "./assets/img/testUser.jpeg"
import s from "./SidebarAccount.module.css"
import type { UserAccount } from "@/types/taskflow";

type SidebarAccountProps = UserAccount;

function SidebarAccount({ name, mail, url }: SidebarAccountProps) {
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
        </div>
    )
}

export default SidebarAccount
