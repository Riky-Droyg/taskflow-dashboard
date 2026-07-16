import Image from "next/image"
import testUser from "./assets/img/testUser.jpeg"
import s from "./SidebarAccount.module.css"

interface SidebarAccount {
    name: string,
    mail: string,
    url?: string,

}

function SidebarAccount({ name, mail, url }: SidebarAccount) {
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