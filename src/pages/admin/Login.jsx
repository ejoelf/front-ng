import "./Login.css";
import NGLoader from "../../components/common/NGLoader";
import { useMemo, useState } from "react";
import { login } from "../../store/authStore";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const nav = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const canSubmit = useMemo(() => {
    return (
      String(username || "").trim().length > 0 &&
      String(password || "").trim().length > 0
    );
  }, [username, password]);

  async function onSubmit(e) {
    e.preventDefault();
    if (loading) return;

    const u = String(username || "").trim();
    const p = String(password || "").trim();

    if (!u || !p) {
      setError("Completá usuario y contraseña.");
      return;
    }

    setLoading(true);
    setError("");

    const res = await login({ username: u, password: p });

    if (!res.ok) {
      setError(res.message || "Credenciales inválidas.");
      setLoading(false);
      return;
    }

    setLoading(false);
    nav("/admin/dashboard", { replace: true });
  }

  return (
    <div className="loginWrap">
      <div className="loginSide">
        <img className="loginSideLogo" src="/LogoNG.png" alt="NG" />
        <div>
          <div className="cap">Panel de gestión</div>
          <div className="loginBig">Tu agenda.<br /><i>En orden.</i></div>
        </div>
        <div className="cap">NG · Nico Galicia Mens hair stylist</div>
      </div>

      <div className="loginForm">
        <form className="loginBox" onSubmit={onSubmit}>
          <img className="loginLogo" src="/LogoNG.png" alt="NG Nico Galicia" />
          <h1>Acceso privado</h1>
          <div className="cap loginCap">Solo para el equipo de NG</div>

          <label className="loginF">
            <span>Usuario</span>
            <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" />
          </label>

          <label className="loginF">
            <span>Contraseña</span>
            <div className="loginPass">
              <input
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="eyeBtn"
                onClick={() => setShowPass((x) => !x)}
                aria-label={showPass ? "Ocultar contraseña" : "Mostrar contraseña"}
                title={showPass ? "Ocultar" : "Mostrar"}
              >
              {showPass ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M10.58 10.58A2 2 0 0 0 12 14a2 2 0 0 0 1.42-.58"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M6.61 6.61C4.2 8.17 2.7 10.2 2 12c1.3 3.4 5 7 10 7 1.5 0 2.9-.3 4.1-.8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M17.4 17.4C19.4 15.9 20.7 14 21.1 12c-1.3-3.4-5-7-10-7-1.2 0-2.4.2-3.4.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M3 3l18 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              )}
              </button>
            </div>
          </label>

          {error ? (
            <div className="loginError" role="alert" aria-live="polite">{error}</div>
          ) : null}

          {loading ? (
            <NGLoader small msgs={["Ingresando", "Abriendo tu panel"]} />
          ) : (
            <button className="ngBtn loginBtn" type="submit" disabled={!canSubmit}>Ingresar</button>
          )}

          <Link className="loginBack" to="/">← Volver al sitio</Link>
        </form>
      </div>
    </div>
  );
}
