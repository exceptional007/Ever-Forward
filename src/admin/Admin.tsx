import { ArrowLeft, ArrowRight, Eye, EyeOff, Mail, KeyRound, ShieldCheck } from "lucide-react";
import { StudioArt } from "./StudioArt";
import { createClient, type Session } from "@supabase/supabase-js";
import { useEffect, useState, type FormEvent } from "react";
import { projectUrl, publicKey, readContent, defaults } from "@/data/content";
import Studio from "./Studio";
import "./admin.css";

const db =
  projectUrl && publicKey
    ? createClient(projectUrl, publicKey, { auth: { flowType: "pkce" } })
    : null;
export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState(Boolean(db));
  const [error, setError] = useState("");
  const [row, setRow] = useState<Awaited<ReturnType<typeof readContent>>>();
  const [visible, setVisible] = useState(false);
  const [google, setGoogle] = useState(false);
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    if (!db) return;
    fetch(projectUrl + "/auth/v1/settings", { headers: { apikey: publicKey } })
      .then((r) => r.json())
      .then((settings) => setGoogle(settings.external?.google === true))
      .catch(() => {});
    const { data } = db.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (!next) {
        setRow(undefined);
        setBusy(false);
      }
      if (event === "SIGNED_IN") setError("");
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const id = session?.user.id;
  useEffect(() => {
    if (!id || !db) return;
    let current = true;
    setBusy(true);
    const client = db;
    async function load() {
      const result = await client.from("portfolio_owner").select("uid").eq("uid", id).maybeSingle();
      if (result.error) throw Error("Could not verify access. Check the database migration.");
      if (!result.data) throw Error("This account has no editor access.");
      const data = await readContent();
      if (current) setRow(data);
    }
    load()
      .catch((e) => {
        if (current) setError(e.message);
      })
      .finally(() => {
        if (current) setBusy(false);
      });
    return () => {
      current = false;
    };
  }, [id]);
  async function login(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!db) return;
    setBusy(true);
    setError("");
    try {
      const form = event && new FormData(event.currentTarget);
      const result = form
        ? await db.auth.signInWithPassword({
            email: String(form.get("email")).trim(),
            password: String(form.get("password")),
          })
        : await db.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: location.origin + "/admin" },
          });
      if (result.error) throw result.error;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign-in failed");
      setBusy(false);
    }
  }
  if (preview && !db && import.meta.env.DEV)
    return <Studio initial={{ content: defaults, revision: 0 }} client={null} />;
  if (row && session) return <Studio key={id} initial={row} client={db} />;
  return (
    <main className="studio gate">
      <div className="gate-frame">
        <div className="vault">
          <a href="/">
            <ArrowLeft /> Portfolio
          </a>
          <StudioArt kind="login" />
          <div className="vault-caption">
            <span>Akshhat Srivastava</span>
            <b>Portfolio Studio</b>
          </div>
        </div>
        <div className="gate-card">
          <div className="studio-kicker">
            <ShieldCheck /> Owner access
          </div>
          <h1>{session ? "Studio access" : "Welcome back"}</h1>
          {!session && db && <p>Sign in to edit and publish your portfolio.</p>}
          {!db ? (
            <>
              <p>Connect Supabase to sign in and publish.</p>
              {import.meta.env.DEV && (
                <button onClick={() => setPreview(true)}>Try editor locally</button>
              )}
            </>
          ) : session ? (
            <>
              <p>{session.user.email}</p>
              <button onClick={() => db.auth.signOut()}>Sign out</button>
            </>
          ) : (
            <form onSubmit={login}>
              {google && (
                <>
                  <button type="button" disabled={busy} onClick={() => login()}>
                    Sign in with Google
                  </button>
                  <div className="gate-divider">or use your email</div>
                </>
              )}
              <label>
                Email
                <span className="credential">
                  <Mail />
                  <input type="email" name="email" autoComplete="username" required />
                </span>
              </label>
              <div className="password-field">
                <label htmlFor="access-password">Password</label>
                <span className="credential">
                  <KeyRound />
                  <input
                    id="access-password"
                    type={visible ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    aria-label={visible ? "Hide password" : "Show password"}
                    onClick={() => setVisible((v) => !v)}
                  >
                    {visible ? <EyeOff /> : <Eye />}
                  </button>
                </span>
              </div>
              <button type="submit" className="primary" disabled={busy}>
                Sign in <ArrowRight />
              </button>
            </form>
          )}
          <p role="status">{busy ? "Checking access…" : error}</p>
          <a href="/privacy/">Privacy policy</a>
        </div>
      </div>
    </main>
  );
}
