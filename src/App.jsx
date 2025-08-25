import { useEffect, useRef, useState } from "react";

export default function App() {
  const FLAG_URL = "https://wgg522pwivhvi5gqsn675gth3q0otdja.lambda-url.us-east-1.on.aws/636172";

  const [loading, setLoading] = useState(true);
  const [flag, setFlag] = useState("");
  const [shownCount, setShownCount] = useState(0);
  const [error, setError] = useState("");

  const fetchedRef = useRef(false);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const ac = new AbortController();
    const timeout = setTimeout(() => ac.abort("timeout"), 10000); // 10s safety

    (async () => {
      try {
        console.log("Fetching:", FLAG_URL);
        const res = await fetch(FLAG_URL, {
          method: "GET",
          cache: "no-store",
          mode: "cors",
          signal: ac.signal
        });
        console.log("Status:", res.status);
        const text = await res.text();
        console.log("Response text:", text);
        setFlag(text.trim());
        setLoading(false);
      } catch (e) {
        console.error("Fetch failed:", e);
        setError(e?.message || String(e));
        setFlag("ERROR");
        setLoading(false);
      } finally {
        clearTimeout(timeout);
      }
    })();

    return () => {
      ac.abort("unmount");
      clearTimeout(timeout);
    };
  }, [FLAG_URL]);

  useEffect(() => {
    if (!loading && flag && !hasAnimated.current) {
      hasAnimated.current = true;
      let i = 0;
      const interval = setInterval(() => {
        i += 1;
        setShownCount(i);
        if (i >= flag.length) clearInterval(interval);
      }, 500);
      return () => clearInterval(interval);
    }
  }, [loading, flag]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Fetch error: {error}</p>;

  return (
    <ul>
      {flag.slice(0, shownCount).split("").map((ch, idx) => (
        <li key={idx}>{ch}</li>
      ))}
    </ul>
  );
}
