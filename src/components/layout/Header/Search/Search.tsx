"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import s from "./search.module.css"

function Search() {
    const router = useRouter();
    const [query, setQuery] = useState("");

    function submitSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (query.trim()) router.push(`/tasks?q=${encodeURIComponent(query.trim())}`);
    }

    return (
        <form className={s.search} onSubmit={submitSearch}>
            <svg className={s.icon}>
                <use href="/icons/sprite.svg#search" aria-hidden="true"/>
            </svg>

            <input
                className={s.input}
                type="search"
                placeholder="Search tasks, projects..."
                aria-label="Search tasks and projects"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
            />
        </form>
    )
}

export default Search
