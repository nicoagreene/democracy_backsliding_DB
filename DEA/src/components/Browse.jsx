import { useEffect, useState } from 'react';


export default function Browse (){
    const [articles, setArticles] = useState(null);
    
    const [error, setError] = useState(null);

    useEffect(() => {
        async function load() {
            try {
                const res = await fetch(`/api/articles/browse`);
                if (!res.ok) throw new Error(`Request failed: ${res.status}`);
                const data = await res.json();
                setArticles(data);
            } catch (err) {
                setError(err.message);
            }
        }
        load();
    }, [])

    if (error) return <p>Error: {error}</p>;
    if (!articles) return <p>Loading...</p>;
    if (articles.length === 0) return <p>No articles found.</p>;

    return (
        <div>
            <h1>Browse Articles</h1>
            <ul>
                {articles.map((a) => (
                    <li key={a.id}>
                        <h2>
                            <a href={a.source_url} target="_blank" rel="noreferrer">
                                {a.article_name}
                            </a>
                        </h2>
                        <p>
                            {a.source_name} · {a.publication_date}
                            {a.classification && ` · ${a.classification.replace(/_/g, ' ')}`}
                        </p>
                        <p>{a.summary}</p>
                        <p><strong>Why it matters:</strong> {a.violation_description}</p>
                        <p>
                            {a.categories.map((c) => (
                                <span key={c} style={{ marginRight: 8 }}>
                                    [{c.replace(/_/g, ' ')}]
                                </span>
                            ))}
                        </p>
                    </li>
                ))}
            </ul>
        </div>
    )
}