import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './SearchBar.css';

// Reusable search bar. Submitting routes to /browse?q=..., and the Browse
// page reads q from the URL and calls the search endpoint. Keeping the query
// in the URL means searches can be bookmarked/shared and the back button works.
export default function SearchBar({ placeholder = 'search for articles' }) {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const urlQuery = searchParams.get('q') ?? '';
    const [value, setValue] = useState(urlQuery);

    // Keep the input in sync when the URL changes (e.g. back/forward buttons).
    // Done during render rather than in an effect to avoid an extra render pass.
    const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
    if (urlQuery !== prevUrlQuery) {
        setPrevUrlQuery(urlQuery);
        setValue(urlQuery);
    }

    function handleSubmit(e) {
        e.preventDefault();
        const q = value.trim();
        // Empty search just shows the regular browse list.
        navigate(q ? `/browse?q=${encodeURIComponent(q)}` : '/browse');
    }

    return (
        <form className="search-bar" role="search" onSubmit={handleSubmit}>
            <input
                type="search"
                className="search-bar__input"
                placeholder={placeholder}
                aria-label="Search for articles"
                value={value}
                onChange={(e) => setValue(e.target.value)}
            />
        </form>
    );
}
