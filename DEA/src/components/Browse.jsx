import { useEffect, useState } from 'react';


export default function Browse (){
    const [message, setMessage] = useState(null);
    
    useEffect(() => {
        async function load() {
            const res = await fetch(`/api/hiiii`);
            if (!res.ok) throw new Error(`Request failed: ${res.status}`);
            const data = await res.json();
            setMessage(data);
        }
        load();
    }, [])

    return (
        <h1>{message?.Hi ?? "loading ...."}</h1>
    )
}