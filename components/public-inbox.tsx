"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Send, Sparkles, CheckCircle2, ArrowUpRight } from "lucide-react";

export default function PublicInboxPage() {
  const params = useParams<{ username: string }>();
  const username = decodeURIComponent(params.username || "").toLowerCase();
  const supabase = useMemo(() => createClient(), []);
  const [loading, setLoading] = useState(true);
  const [shareSlug, setShareSlug] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data, error: lookupError } = await supabase
        .from("profiles")
        .select("username,share_slug")
        .eq("username", username)
        .maybeSingle();
      if (!active) return;
      if (lookupError || !data) setError("We couldn't find this tbh🙌 link.");
      else setShareSlug((data as { share_slug: string }).share_slug);
      setLoading(false);
    };
    void load();
    return () => { active = false; };
  }, [supabase, username]);

  const send = async () => {
    if (!message.trim() || !shareSlug || sending) return;
    setSending(true);
    setError("");
    try {
      const response = await fetch((process.env.NEXT_PUBLIC_SUPABASE_URL || "") + "/functions/v1/submit-anonymous-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "",
        },
        body: JSON.stringify({ share_slug: shareSlug, body: message.trim(), category: "message" }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Your message could not be sent. Try again.");
      setSent(true);
      setMessage("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Your message could not be sent.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="app-shell" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <section className="modal-card" style={{ width: "min(100%, 520px)", position: "relative" }}>
        <span className="pill"><Sparkles size={13}/> ANONYMOUS INBOX</span>
        <h2 style={{ marginTop: 22 }}>{!loading && error && !shareSlug ? "This link is no longer active." : "Send a little honesty."}</h2>
        {!(!loading && error && !shareSlug) && <p className="modal-sub">You're sending an anonymous message to <b>@{username}</b>. No account needed.</p>}
        {loading ? <div className="empty-state">Opening their inbox…</div> : error && !shareSlug ? <div className="empty-state">{error}<p style={{marginTop:12}}>This profile has been cleared. Create a new account to get a fresh tbh🙌 link.</p><a className="primary-btn full" href="/" style={{display:"flex",justifyContent:"center",marginTop:16}}>Go to tbh🙌</a></div> : sent ? (
          <div className="empty-state" style={{ padding: 28 }}>
            <CheckCircle2 size={34} />
            <h3>Message sent!</h3>
            <p>Your message has been delivered anonymously.</p>
            <a className="primary-btn full" href="/?join=1" style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>Get your own tbh🙌 link <ArrowUpRight size={16}/></a>
          </div>
        ) : (
          <>
            <textarea className="modal-textarea" value={message} onChange={e => setMessage(e.target.value)} maxLength={2000} placeholder="Type your anonymous message..." />
            <div className="modal-footer">
              <small>{message.length}/2000 · They won't see who sent it.</small>
              <button className="primary-btn" disabled={!message.trim() || sending || loading} onClick={() => void send()}>{sending ? "Sending…" : "Send anonymously"} <Send size={15}/></button>
            </div>
            {error && <p className="muted" role="alert">{error}</p>}
          </>
        )}
        <p className="muted" style={{ textAlign: "center", marginTop: 22 }}>tbh🙌 · Say it all. Stay unknown.</p>
      </section>
    </main>
  );
}
