import { useState } from 'react';
import { CheckSquare, ArrowRight, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import type { User } from '../../types/auth';
import { getErrorMessage } from '../../utils/errors';

interface Props {
  onLoginSuccess: (user: User) => void;
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500';

function Field({
  id,
  label,
  ...props
}: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className='mb-1 block text-xs font-semibold text-slate-500'>
        {label}
      </label>
      <input id={id} className={inputClass} {...props} />
    </div>
  );
}

export default function AuthPage({ onLoginSuccess }: Props) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const authenticate = async (url: string, payload: object) => {
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post<User>(url, payload);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      onLoginSuccess(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    authenticate(
      isLogin ? '/auth/login' : '/auth/register',
      isLogin ? { email, password } : { name, email, password },
    );
  };

  const handleDemo = () =>
    authenticate('/auth/login', {
      email: 'demo@example.com',
      password: 'demo1234',
    });

  return (
    <div className='flex min-h-screen items-center justify-center bg-slate-100 p-4'>
      <div className='w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl'>
        <div className='mb-6 flex items-center justify-center gap-3'>
          <div className='rounded-2xl bg-indigo-600 p-2.5 text-white'>
            <CheckSquare size={28} />
          </div>
          <span className='text-2xl font-bold text-slate-900'>TaskFlow</span>
        </div>
        <h2 className='mb-2 text-center text-xl font-bold text-slate-800'>
          {isLogin ? 'Welcome back!' : 'Create an account'}
        </h2>
        <p className='mb-6 text-center text-sm text-slate-400'>
          {isLogin ? 'Enter your login details.' : 'Fill out the registration form.'}
        </p>
        {error && (
          <div
            role='alert'
            className='mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-center text-sm text-red-600'
          >
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className='space-y-4'>
          {!isLogin && (
            <Field
              id='name'
              label='Name'
              type='text'
              required
              minLength={2}
              placeholder='Alex Johnson'
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete='name'
            />
          )}
          <Field
            id='email'
            label='Email'
            type='email'
            required
            placeholder='alex@example.com'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete='email'
          />
          <Field
            id='password'
            label='Password'
            type='password'
            required
            minLength={6}
            placeholder='••••••••'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
          />
          <button
            type='submit'
            disabled={loading}
            className='mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 font-semibold text-white shadow-md shadow-indigo-200 transition-all hover:bg-indigo-700 disabled:opacity-60'
          >
            {loading ? (
              <Loader2 size={18} className='animate-spin' />
            ) : (
              <>
                {isLogin ? 'Sign in' : 'Sign up'}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
        {isLogin && (
          <button
            type='button'
            onClick={handleDemo}
            disabled={loading}
            className='mt-3 w-full cursor-pointer rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 disabled:opacity-60'
          >
            Try demo account
          </button>
        )}
        <p className='mt-4 text-center text-xs text-slate-400'>
          This is a portfolio demo project. Please use any fake test data (e.g. test@example.com)
          and don't enter real credentials.
        </p>
        <div className='mt-6 text-center'>
          <button
            type='button'
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className='cursor-pointer text-sm font-medium text-indigo-600 hover:text-indigo-700'
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
          </button>
        </div>
      </div>
    </div>
  );
}
