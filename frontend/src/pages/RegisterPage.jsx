import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STUDENT' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/meus-cursos', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Não foi possível criar sua conta.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4">
      <h1 className="text-2xl font-bold text-white">Criar conta</h1>
      <p className="mt-1 text-sm text-slate-400">Leva menos de um minuto.</p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <div>
          <label className="mb-1 block text-sm text-slate-300">Nome</label>
          <input
            required
            minLength={2}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-brand-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-300">E-mail</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-brand-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-300">Senha</label>
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-brand-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm text-slate-300">Eu quero...</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: 'STUDENT', label: 'Aprender (aluno)' },
              { value: 'INSTRUCTOR', label: 'Ensinar (instrutor)' },
            ].map((opt) => (
              <button
                type="button"
                key={opt.value}
                onClick={() => setForm({ ...form, role: opt.value })}
                className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                  form.role === opt.value
                    ? 'border-brand-500 bg-brand-500/10 text-white'
                    : 'border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 rounded-lg bg-brand-600 py-2.5 font-semibold text-white transition-colors hover:bg-brand-500 disabled:opacity-60"
        >
          {submitting ? 'Criando conta...' : 'Criar conta'}
        </button>
      </form>

      <p className="mt-6 text-sm text-slate-400">
        Já tem conta?{' '}
        <Link to="/login" className="font-medium text-brand-400 hover:text-brand-300">
          Entrar
        </Link>
      </p>
    </div>
  );
}
