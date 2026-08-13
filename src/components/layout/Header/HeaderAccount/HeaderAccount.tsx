import Image from "next/image";
import testUser from "./assets/img/testUser.jpeg";
import s from "./HeaderAccount.module.css";
import { useAuth } from "@/components/providers/AuthProvider";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function HeaderAccount({
  isOpen,
  onToggle,
  onClose,
}: {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const outside = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) onClose();
    };
    const escape = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", escape);
    };
  }, [isOpen, onClose]);

  async function signOut() {
    onClose();
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className={s.account} ref={accountRef}>
      <button
        className={s.accountButton}
        type="button"
        aria-label="Open account menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        <Image
          className={s.accountImage}
          src={user.url ? user.url : testUser}
          alt=""
          width={40}
          height={40}
        />
      </button>
      {isOpen ? (
        <div className={s.menu} role="menu">
          <div className={s.identity}>
            <strong title={user.name}>{user.name}</strong>
            <span title={user.mail}>{user.mail}</span>
          </div>
          <Link href="/settings" role="menuitem" onClick={onClose}>
            Settings
          </Link>
          <button type="button" role="menuitem" onClick={signOut}>
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default HeaderAccount;
