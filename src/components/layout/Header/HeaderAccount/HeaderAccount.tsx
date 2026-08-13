import Image from "next/image";
import testUser from "./assets/img/testUser.jpeg";
import s from "./HeaderAccount.module.css";
import { useAuth } from "@/components/providers/AuthProvider";

function HeaderAccount() {
  const { user } = useAuth();
  return (
    <div className={s.account}>
      <Image
        className={s.accountImage}
        src={user.url ? user.url : testUser}
        alt={`${user.name} avatar`}
        width={40}
        height={40}
      />
    </div>
  );
}

export default HeaderAccount;
