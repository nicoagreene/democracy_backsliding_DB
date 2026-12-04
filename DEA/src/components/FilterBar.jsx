import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterDropdown from './FilterDropdown';
import { CATEGORIES, sourceLabel } from './filterOptions';

// Category + source filters. The selected values live in the URL
// (?category=...&source=...) alongside the search query, and Browse reads them from there.
export default function FilterBar() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [sources, setSources] = useState([]);

    // Source list comes from the DB so it stays up to date as articles are added.
    useEffect(() => {
        const controller = new AbortController();
        fetch('/api/sources', { signal: controller.signal })
            .then((res) => (res.ok ? res.json() : []))
            .then((data) =>
                setSources(
                    data.map((s) => ({ value: s.source_name, label: sourceLabel(s.source_name), count: s.count })),
                ),
            )
            .catch(() => {}); // if this fails the dropdown is just empty
        return () => controller.abort();
    }, []);

    // Set or clear one filter, keeping the search query and the other filter.
    function setParam(key, value) {
        const next = new URLSearchParams(searchParams);
        if (value) next.set(key, value);
        else next.delete(key);
        setSearchParams(next);
    }

    return (
        <div className="filter-bar">
            <FilterDropdown
                label="Category"
                options={CATEGORIES}
                selected={searchParams.get('category')}
                onSelect={(v) => setParam('category', v)}
            />
            <FilterDropdown
                label="Source"
                options={sources}
                selected={searchParams.get('source')}
                onSelect={(v) => setParam('source', v)}
                searchable
            />
        </div>
    );
}
