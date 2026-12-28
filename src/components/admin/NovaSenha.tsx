'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

// Página de destino do link de recuperação do Supabase Auth: valida o link e define a nova senha.
export function NovaSenha({ supabaseUrl, anonKey }: { supabaseUrl: string; anonKey: string }) {
  const [ready, setReady] = useState<'checking' | 'ok' | 'invalid'>('checking');
  const [pw, setPw] = useState(''); const [pw2, setPw2] = useState(''); const [err, setErr] = useState(''); const [done, setDone] = useState(false);

  useEffect(() => {
    const sb = createClient(supabaseUrl, anonKey);
    (async () => {
      const url = new URL(location.href);
      const code = url.searchParams.get('code');
      if (code) {
        const { error } = await sb.auth.exchangeCodeForSession(code);
        history.replaceState(null, '', '/admin/nova-senha');
        setReady(error ? 'invalid' : 'ok'); return;
      }
      // Fluxo implícito (#access_token): o cliente lê o hash sozinho.
      await new Promise((r) => setTimeout(r, 300));
      const { data } = await sb.auth.getSession();
      if (location.hash) history.replaceState(null, '', '/admin/nova-senha');
      setReady(data.session ? 'ok' : 'invalid');
    })();
  }, [supabaseUrl, anonKey]);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    if (pw.length < 10) { setErr('Use pelo menos 10 caracteres.'); return; }
    if (pw !== pw2) { setErr('As senhas não conferem.'); return; }
    const { error } = await createClient(supabaseUrl, anonKey).auth.updateUser({ password: pw });
    if (error) setErr('Não foi possível salvar. Peça um novo link e tente de novo.'); else setDone(true);
  }

  return (
    <div className="card mx-auto max-w-md p-8">
      <h1 className="text-2xl font-bold">Criar nova senha</h1>
      {ready === 'checking' && <p className="mt-4 text-sm text-mist/70">Validando o link…</p>}
      {ready === 'invalid' && <p className="mt-4 text-sm text-mist/75">Este link expirou ou já foi usado. Volte ao <a className="text-lilac underline" href="/admin">login</a> e clique em “Esqueci minha senha” para receber outro.</p>}
      {ready === 'ok' && (done ? (
        <p className="mt-4 text-sm text-mist/75">Senha atualizada. <a className="text-lilac underline" href="/admin">Entrar no painel</a></p>
      ) : (
        <form onSubmit={save} className="mt-6 grid gap-3">
          <input className="field" type="password" autoComplete="new-password" required placeholder="Nova senha (mín. 10 caracteres)" value={pw} onChange={(e) => setPw(e.target.value)} aria-label="Nova senha" />
          <input className="field" type="password" autoComplete="new-password" required placeholder="Repita a nova senha" value={pw2} onChange={(e) => setPw2(e.target.value)} aria-label="Repita a nova senha" />
          <button className="btn-sun">Salvar nova senha</button>
        </form>
      ))}
      {err && <p role="alert" className="mt-4 text-sm text-sun">{err}</p>}
    </div>
  );
}
