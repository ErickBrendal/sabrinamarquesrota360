'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { devLogin } from '@/lib/actions/admin';

export function AdminLogin({ supabaseUrl, anonKey, devMode }: { supabaseUrl: string; anonKey: string; devMode: boolean }) {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [tok, setTok] = useState(''); const [err, setErr] = useState(''); const [mode, setMode] = useState<'login' | 'reset'>('login'); const [sent, setSent] = useState(false);
  async function login(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    const sb = createClient(supabaseUrl, anonKey);
    const { error } = await sb.auth.signInWithPassword({ email, password: pw });
    if (error) setErr('Não foi possível entrar.'); else location.reload();
  }
  async function reset(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    const sb = createClient(supabaseUrl, anonKey);
    await sb.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${location.origin}/admin/nova-senha` });
    setSent(true); // mensagem neutra: não revela se o e-mail existe
  }
  async function dev(e: React.FormEvent) {
    e.preventDefault();
    const r = await devLogin(tok);
    if (r.ok) location.reload(); else setErr(r.error);
  }
  return (
    <div className="card mx-auto max-w-md p-8">
      <h1 className="text-2xl font-bold">Painel da equipe</h1>
      {supabaseUrl && anonKey ? (
        mode === 'login' ? (
        <form onSubmit={login} className="mt-6 grid gap-3">
          <input className="field" type="email" required placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="E-mail" />
          <input className="field" type="password" required placeholder="Senha" value={pw} onChange={(e) => setPw(e.target.value)} aria-label="Senha" />
          <button className="btn-sun">Entrar</button>
          <button type="button" className="text-sm text-lilac underline" onClick={() => { setMode('reset'); setErr(''); }}>Esqueci minha senha</button>
          <p className="text-xs text-mist/50">Acesso restrito aos administradores.</p>
        </form>
        ) : sent ? (
          <div className="mt-6 grid gap-3 text-sm text-mist/75">
            <p>Se este e-mail for de um administrador, enviamos um link para criar uma nova senha. Confira a caixa de entrada e o spam.</p>
            <button type="button" className="text-sm text-lilac underline" onClick={() => { setMode('login'); setSent(false); }}>Voltar ao login</button>
          </div>
        ) : (
        <form onSubmit={reset} className="mt-6 grid gap-3">
          <p className="text-sm text-mist/70">Informe seu e-mail de administrador para receber o link de nova senha.</p>
          <input className="field" type="email" required placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="E-mail" />
          <button className="btn-sun">Enviar link</button>
          <button type="button" className="text-sm text-lilac underline" onClick={() => setMode('login')}>Voltar ao login</button>
        </form>
        )
      ) : <p className="mt-4 text-sm text-mist/70">Supabase ainda não configurado.</p>}
      {devMode && (
        <form onSubmit={dev} className="mt-8 grid gap-3 border-t border-line pt-6">
          <p className="chip w-fit border-sun/60 text-sun">Modo desenvolvimento</p>
          <input className="field" type="password" placeholder="ADMIN_DEV_TOKEN" value={tok} onChange={(e) => setTok(e.target.value)} aria-label="Token de desenvolvimento" />
          <button className="btn-ghost">Entrar (dev)</button>
        </form>
      )}
      {err && <p role="alert" className="mt-4 text-sm text-sun">{err}</p>}
    </div>
  );
}
