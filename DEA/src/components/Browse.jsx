import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ArticleView from './ArticleView';
import SearchBar from './SearchBar';
import './Browse.css';


export default function Browse (){
    const [searchParams] = useSearchParams();
    const q = searchParams.get('q') ?? '';

    // Results are stored with the query they belong to, so when q changes
    // we know the stored results are stale and show "Loading..." instead.
    const [result, setResult] = useState(null); // { q, articles } or { q, error }
    const isCurrent = result && result.q === q;
    const articles = isCurrent ? result.articles : null;
    const error = isCurrent ? result.error : null;

    // Re-fetch whenever the search query in the URL changes.
    // With no q the endpoint returns the normal newest-first browse list.
    useEffect(() => {
        // Abort the old request if q changes before it finishes,
        // so a slow earlier search can't overwrite newer results.
        const controller = new AbortController();

        async function load() {
            try {
                const params = new URLSearchParams();
                if (q) params.set('q', q);
                const res = await fetch(`/api/browse?${params}`, { signal: controller.signal });
                if (!res.ok) throw new Error(`Request failed: ${res.status}`);
                const data = await res.json();
                setResult({ q, articles: data });
            } catch (err) {
                if (err.name !== 'AbortError') setResult({ q, error: err.message });
            }
        }
        load();
        return () => controller.abort();
    }, [q])

    let content;
    if (error) content = <p>Error: {error}</p>;
    else if (!articles) content = <p>Loading...</p>;
    else if (articles.length === 0) {
        content = <p>{q ? `No articles found for "${q}".` : 'No articles found.'}</p>;
    } else {
        content = articles.map((a) => <ArticleView key={a.id} {...a} />);
    }

    return (
        <main className="browse">
            <SearchBar />
            <div className="browse-results">{content}</div>
        </main>
    )
}
