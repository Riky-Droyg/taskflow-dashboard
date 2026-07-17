import Image from "next/image"
import testUser from "./assets/img/testUser.jpeg"
import s from "./HeaderAccount.module.css"

interface HeaderAccountProps {
    url?: string,

}

function HeaderAccount({ url }: HeaderAccountProps) {
    return (
        <div className={s.account}>
            <Image
                className={s.accountImage}
                src={url ? url : testUser}
                alt="User avatar"
                width={40}
                height={40}
            />
        </div>
    )
}

export default HeaderAccount