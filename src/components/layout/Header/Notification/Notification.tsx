import s from "./notification.module.css"

function Notification() {

    return (
        <div className={s.notificationWrapper}>
            <svg width="26" height="26" aria-hidden="true" className={s.notificationIcon}>
                <use href="/icons/sprite.svg#notification" />
            </svg>
        </div>
    )
}

export default Notification

