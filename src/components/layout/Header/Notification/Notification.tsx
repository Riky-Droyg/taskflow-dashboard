import s from "./notification.module.css"

function Notification() {

    return (
        <button className={s.notificationWrapper} type="button" aria-label="Notifications">
            <svg aria-hidden="true" className={s.notificationIcon}>
                <use href="/icons/sprite.svg#notification" />
            </svg>
        </button>
    )
}

export default Notification
