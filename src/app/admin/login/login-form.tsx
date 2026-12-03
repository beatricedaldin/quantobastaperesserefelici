'use client';

import { useActionState } from 'react';
import { login } from './actions';

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="grid gap-4">
      <label>
        <span className="field-label">Email</span>
        <input name="email" type="email" autoComplete="email" className="input" required />
      </label>
      <label>
        <span className="field-label">Password</span>
        <input name="password" type="password" autoComplete="current-password" className="input" required />
      </label>
      {error && <p role="alert" className="font-semibold text-rosa">{error}</p>}
      <button className="btn-rosa mt-2" disabled={pending}>
        {pending ? 'Entro…' : 'Entra'}
      </button>
    </form>
  );
}
