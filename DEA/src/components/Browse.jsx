import { useEffect, useState } from 'react';
import ArticleView from './ArticleView';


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
            {articles.map((a) => (
                <ArticleView key={a.id} {...a} />
            ))}
        </div>
    )
}