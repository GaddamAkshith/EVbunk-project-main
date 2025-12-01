import { useState, useEffect } from "react";
import { firebaseDataFunctions } from "../data";

const useAuthenticatedFetch = ({
  url,
  method = "GET",
  body = null,
  dependencies = [],
}) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const token = await firebaseDataFunctions.getFirebaseIdToken();

        const res = await fetch(url, {
          method,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          ...(body ? { body: JSON.stringify(body) } : {}),
        });

        const result = await res.json();

        if (!res.ok) {
          throw new Error(result.message || "Failed to fetch");
        }

        setData(result);
      } catch (err) {
        console.error("Fetch error:", err);
        setError(err.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies); // trigger re-fetch on dependency change

  return { data, error, loading };
};

export default useAuthenticatedFetch;
