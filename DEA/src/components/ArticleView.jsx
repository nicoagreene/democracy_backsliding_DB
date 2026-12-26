import { useEffect, useRef, useState } from 'react';
import './ArticleView.css';
import { sourceLabel, violationLabels } from './filterOptions';

// "2026-07-02" -> "July 2, 2026". Parse the parts by hand so the date
// isn't shifted a day back by UTC -> local timezone conversion.
function formatDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return dateStr;
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

export default function ArticleView({
    article_name,
    publication_date,
    categories,
    source_name,
    source_url,
    citation,
    violation_description,
    summary,
}) {
    const [citeOpen, setCiteOpen] = useState(false);
    const citeRef = useRef(null);

    // Close the citation dropdown on outside click or Escape.
    useEffect(() => {
        if (!citeOpen) return;
        function handleClick(e) {
            if (citeRef.current && !citeRef.current.contains(e.target)) {
                setCiteOpen(false);
            }
        }
        function handleKey(e) {
            if (e.key === 'Escape') setCiteOpen(false);
        }
        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
        };
    }, [citeOpen]);

    return (
        <article className="article-view">
            <div className="article-view__body">
                <h2 className="article-view__title">
                    <a href={source_url} target="_blank" rel="noreferrer">
                        {article_name}
                    </a>
                </h2>
                <p className="article-view__meta">
                    {source_name && sourceLabel(source_name)}
                    {source_name && publication_date && ' · '}
                    {formatDate(publication_date)}
                    {categories && ' · '}
                    {categories && violationLabels(categories)}
                </p>
                {summary && <p className="article-view__summary">Summary: {summary}</p>}
                {violation_description && (
                    <p className="article-view__violation">
                        Violation: {violation_description}
                    </p>
                )}
            </div>

            {citation && (
                <div className="article-view__cite" ref={citeRef}>
                    <button
                        type="button"
                        className="article-view__cite-btn"
                        aria-expanded={citeOpen}
                        onClick={() => setCiteOpen((o) => !o)}
                    >
                        cite
                    </button>
                    {citeOpen && (
                        <div className="article-view__cite-pop" role="dialog">
                            <p>{citation}</p>
                        </div>
                    )}
                </div>
            )}
        </article>
    );
}

/*
function formatCategories(categories_formatted){
    const res = ""
    for (const category of categories_formatted){
        res += category + " · "
    }

    if res[]

}
*/
