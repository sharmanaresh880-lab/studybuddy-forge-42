import { useState } from 'react';
import { Lock, Mail, Eye, EyeOff } from 'lucide-react';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';

export function StudentLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signup, setSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [recover, setRecover] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function authenticate() {
    setBusy(true); setMessage('');
    try {
      if (recover) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        setMessage(error ? 'Unable to send a reset link right now. Please try again later.' : 'If this email has an account, a password-reset link is on its way.');
        return;
      }
      const result = signup
        ? await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin } })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) setMessage(signup ? 'Account creation failed. Use a strong password and check your email, or sign in if already registered.' : 'Unable to sign in. Check your email and password, and confirm your email if you just registered.');
      else if (signup && !result.data.session) setMessage('Check your email to confirm your account, then sign in.');
    } catch { setMessage('Sign-in is unavailable. Please try again.'); }
    finally { setBusy(false); }
  }
  async function social(provider: 'google' | 'lovable') {
    setBusy(true); setMessage('');
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
      if (result.error) setMessage(result.error.message);
    } catch { setMessage('Sign-in is unavailable. Please try again.'); }
    finally { setBusy(false); }
  }
  return <div className="study-library flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
    <section className="w-full max-w-md rounded-lg border border-border bg-card p-8">
      <Lock className="mb-4 text-primary" /><h1 className="text-2xl font-bold">Tayari Jeet Ki</h1>
      <h2 className="mb-6 mt-2 text-muted-foreground">{recover ? 'Reset your password' : signup ? 'Create student account' : 'Student sign-in'}</h2>
      <form className="space-y-4" onSubmit={e => { e.preventDefault(); void authenticate(); }}>
        <label className="block text-sm"><span className="flex items-center gap-2"><Mail size={14} /> Email</span><input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-md border border-input bg-background p-3" /></label>
        {!recover && <div><label className="block text-sm">Password<div className="relative mt-2"><input required minLength={signup ? 8 : 1} type={showPassword ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-md border border-input bg-background p-3 pr-12" /><Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1" title={showPassword ? 'Hide password' : 'Show password'} aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</Button></div></label>{signup && <p className="mt-2 text-xs text-muted-foreground">Use at least 8 characters and a password you haven’t used elsewhere.</p>}</div>}
        <Button className="w-full" disabled={busy}>{busy ? 'Please wait…' : recover ? 'Send reset link' : signup ? 'Create account' : 'Sign in'}</Button>
      </form>
      <p role="status" className="my-3 text-sm text-muted-foreground">{message}</p>
      <div className="space-y-2">
        {!signup && !recover && <Button variant="link" className="w-full" disabled={busy} onClick={() => { setRecover(true); setMessage(''); }}>Forgot password?</Button>}
        {recover && <Button variant="outline" className="w-full" disabled={busy} onClick={() => { setRecover(false); setMessage(''); }}>Back to sign in</Button>}
        {!recover && <>
        <Button className="google-sign-in w-full" variant="outline" disabled={busy} onClick={() => void social('google')}><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continue with Google</Button>
        <Button className="w-full" variant="outline" disabled={busy} onClick={() => void social('lovable')}><LovableMark />Continue with Lovable</Button>
        <Button className="w-full" variant="ghost" disabled={busy} onClick={() => { setSignup(!signup); setMessage(''); }}>{signup ? 'Already registered? Sign in' : 'Create a student account'}</Button>
        </>}
      </div>
    </section>
  </div>;
}
