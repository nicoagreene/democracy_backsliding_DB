import { useEffect, useRef, useState } from 'react';
import './FilterDropdown.css';

// A pill button that opens a list of options to pick one from.
// options: [{ value, label, count? }]   selected: value or null
// onSelect(value) is called with the picked value, or null to clear.
export default function FilterDropdown({ label, options, selected, onSelect, searchable = false }) {
    const [open, setOpen] = useState(false);
    const [filterText, setFilterText] = useState('');
    const rootRef = useRef(null);

    const selectedOption = options.find((o) => o.value === selected);

    // Close on outside click or Escape (same pattern as the cite popover in ArticleView).
    useEffect(() => {
        if (!open) return;
        function handleClick(e) {
            if (rootRef.current && !rootRef.current.contains(e.target)) close();
        }
        function handleKey(e) {
            if (e.key === 'Escape') close();
        }
        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
        };
    }, [open]);

    function close() {
        setOpen(false);
        setFilterText('');
    }

    function pick(value) {
        onSelect(value);
        close();
    }

    // Match typed text against both the display label and the raw value
    // (so "ABC" and "go" both find ABC News).
    const needle = filterText.trim().toLowerCase();
    const visibleOptions = needle
        ? options.filter(
              (o) => o.label.toLowerCase().includes(needle) || o.value.toLowerCase().includes(needle),
          )
        : options;

    return (
        <div className="filter-dropdown" ref={rootRef}>
            <div className={`filter-dropdown__pill${selected ? ' is-active' : ''}`}>
                <button
                    type="button"
                    className="filter-dropdown__toggle"
                    aria-expanded={open}
                    aria-haspopup="true"
                    onClick={() => (open ? close() : setOpen(true))}
                >
                    {selected ? `${label}: ${selectedOption?.label ?? selected}` : label}
                    {!selected && <span className="filter-dropdown__caret" aria-hidden="true">▾</span>}
                </button>
                {selected && (
                    <button
                        type="button"
                        className="filter-dropdown__clear"
                        aria-label={`Clear ${label} filter`}
                        onClick={() => pick(null)}
                    >
                        ✕
                    </button>
                )}
            </div>

            {open && (
                <div className="filter-dropdown__panel">
                    {searchable && (
                        <input
                            type="search"
                            className="filter-dropdown__search"
                            placeholder={`search ${label.toLowerCase()}s`}
                            aria-label={`Search ${label} options`}
                            value={filterText}
                            onChange={(e) => setFilterText(e.target.value)}
                            autoFocus
                        />
                    )}
                    <ul className="filter-dropdown__list">
                        {visibleOptions.map((o) => (
                            <li key={o.value}>
                                <button
                                    type="button"
                                    className={`filter-dropdown__option${o.value === selected ? ' is-selected' : ''}`}
                                    aria-pressed={o.value === selected}
                                    onClick={() => pick(o.value)}
                                >
                                    <span>{o.label}</span>
                                    {o.count != null && (
                                        <span className="filter-dropdown__count">{o.count}</span>
                                    )}
                                </button>
                            </li>
                        ))}
                        {visibleOptions.length === 0 && (
                            <li className="filter-dropdown__empty">No matches</li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}
