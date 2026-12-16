import { useCallback, useEffect, useRef, useState } from "react";
import api from "../services/http";

// Trae datos públicos con:
//  - caché local: quien vuelve ve la última versión al instante y se actualiza por detrás
//  - reintentos mientras el servidor "despierta"
//  - estado de error con reintento manual
const DELAYS = [0, 1500, 2500, 4000, 6500, 10000, 15000];
const MAX_IMG = 350_000; // fotos más pesadas no se guardan en caché

function readCache(key) {
  try {
    const raw = localStorage.getItem(`ng_cache_${key}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCache(key, value) {
  const slim = JSON.parse(
    JSON.stringify(value, (k, v) => (typeof v === "string" && v.length > MAX_IMG ? "" : v))
  );
  try {
    localStorage.setItem(`ng_cache_${key}`, JSON.stringify(slim));
  } catch {
    // sin lugar en el navegador: seguimos sin caché
  }
}

export function usePublicData(key, path, pick, { retryIfEmpty = true } = {}) {
  const cached = useRef(readCache(key));
  const [data, setData] = useState(cached.current);
  const [loading, setLoading] = useState(!cached.current);
  const [failed, setFailed] = useState(false);
  const [run, setRun] = useState(0);
  const pickRef = useRef(pick);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    (async () => {
      for (let i = 0; i < DELAYS.length; i++) {
        if (cancelled) return;
        if (DELAYS[i]) await new Promise((r) => setTimeout(r, DELAYS[i]));
        if (cancelled) return;
        try {
          const res = await api.get(path);
          const value = pickRef.current(res?.data);
          const empty = Array.isArray(value) ? value.length === 0 : !value;
          if (empty && retryIfEmpty && i < DELAYS.length - 1) continue;
          if (cancelled) return;
          setData(value);
          setLoading(false);
          writeCache(key, value);
          return;
        } catch {
          // el servidor puede estar despertando: seguimos
        }
      }
      if (cancelled) return;
      setLoading(false);
      if (!cached.current) setFailed(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [key, path, retryIfEmpty, run]);

  const retry = useCallback(() => {
    setLoading(true);
    setFailed(false);
    setRun((r) => r + 1);
  }, []);

  return { data, loading, failed, retry };
}
