import s from "./search.module.css"

function Search() {

    return (
        <div className={s.search}>
            <svg className={s.icon}>
                <use href="/icons/sprite.svg#search" aria-hidden="true"/>
            </svg>

            <input
                className={s.input}
                type="search"
                placeholder="Search tasks, projects..."
                aria-label="Search tasks and projects"
            />
        </div>
    )
}

export default Search

