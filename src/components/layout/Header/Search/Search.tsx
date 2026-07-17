import s from "./search.module.css"

function Search() {

    return (
        <div className={s.search}>
            <svg className={s.icon}>
                <use href="/icons/sprite.svg#search" />
            </svg>

            <input
                className={s.input}
                type="search"
                placeholder="Search tasks, projects..."
            />
        </div>
    )
}

export default Search

