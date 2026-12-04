import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ArticleView from './ArticleView';
import SearchBar from './SearchBar';
import FilterBar from './FilterBar';
import { categoryLabel, sourceLabel } from './filterOptions';
import './Browse.css';


export default function Browse (){
    const [searchParams] = useSearchParams();
    const q = searchParams.get('q') ?? '';
    const category = searchParams.get('category') ?? '';
    const source = searchParams.get('source') ?? '';

    // The query string sent to the API, e.g. "q=court&category=judicial_agency".
    // Only includes params that are set; with none the endpoint returns the
    // normal newest-first browse list.
    const apiParams = new URLSearchParams();
    if (q) apiParams.set('q', q);
    if (category) apiParams.set('category', category);
    if (source) apiParams.set('source', source);
    const requestKey = apiParams.toString();

    // Results are stored with the request they belong to, so when the search or
    // filters change we know the stored results are stale and show "Loading..." instead.
    const [result, setResult] = useState(null); // { key, articles } or { key, error }
    const isCurrent = result && result.key === requestKey;
    const articles = isCurrent ? result.articles : null;
    const error = isCurrent ? result.error : null;

    // Re-fetch whenever the search query or filters in the URL change.
    useEffect(() => {
        // Abort the old request if the URL changes before it finishes,
        // so a slow earlier request can't overwrite newer results.
        const controller = new AbortController();

        async function load() {
            try {
                const res = await fetch(`/api/browse?${requestKey}`, { signal: controller.signal });
                if (!res.ok) throw new Error(`Request failed: ${res.status}`);
                const data = await res.json();
                setResult({ key: requestKey, articles: data });
            } catch (err) {
                if (err.name !== 'AbortError') setResult({ key: requestKey, error: err.message });
            }
        }
        load();
        return () => controller.abort();
    }, [requestKey])

    let content;
    if (error) content = <p>Error: {error}</p>;
    else if (!articles) content = <p>Loading...</p>;
    else if (articles.length === 0) content = <p>{emptyMessage(q, category, source)}</p>;
    else content = articles.map((a) => <ArticleView key={a.id} {...a} />);

    return (
        <main className="browse">
            <SearchBar />
            <FilterBar />
            <div className="browse-results">{content}</div>
        </main>
    )
}

// e.g. No articles found for "court" in Judicial Agency from NPR.
function emptyMessage(q, category, source) {
    let msg = 'No articles found';
    if (q) msg += ` for "${q}"`;
    if (category) msg += ` in ${categoryLabel(category)}`;
    if (source) msg += ` from ${sourceLabel(source)}`;
    return msg + '.';
}
