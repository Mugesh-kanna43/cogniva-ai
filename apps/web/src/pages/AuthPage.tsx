import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { CognivaLogo } from '../components/ui/CognivaLogo';
import { Badge, Card } from '../components/ui/Primitives';

interface AuthPageProps {
  mode: 'login' | 'register';
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegister && name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError(null);
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cogniva-bg px-4 py-10 text-cogniva-text">
      <div className="mb-6">
        <Link to="/" className="inline-block">
          <CognivaLogo />
        </Link>
      </div>

      <Card className="w-full max-w-md p-6 sm:p-8">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-semibold text-cogniva-text">
            {isRegister ? 'Create your Cogniva AI account' : 'Sign in to Cogniva AI'}
          </h1>
          <Badge tone="primary">Phase 1 UI</Badge>
        </div>
        <p className="mt-1.5 text-sm text-cogniva-muted">
          {isRegister
            ? 'Start organizing documents and grounded AI research.'
            : 'Access your knowledge workspace, collections, and research reports.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {isRegister && (
            <div>
              <label htmlFor="auth-name" className="mb-1.5 block text-xs font-medium text-cogniva-muted">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cogniva-subtle" />
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Mugesh Kanna"
                  className="w-full rounded-xl border border-cogniva-border bg-cogniva-cardAlt py-2.5 pl-10 pr-3 text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="mb-1.5 block text-xs font-medium text-cogniva-muted">
              Work Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cogniva-subtle" />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-xl border border-cogniva-border bg-cogniva-cardAlt py-2.5 pl-10 pr-3 text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className="mb-1.5 block text-xs font-medium text-cogniva-muted">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cogniva-subtle" />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-cogniva-border bg-cogniva-cardAlt py-2.5 pl-10 pr-10 text-sm text-cogniva-text placeholder:text-cogniva-subtle focus:border-cogniva-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cogniva-muted hover:text-cogniva-text"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-cogniva-error/40 bg-cogniva-error/10 px-3 py-2 text-xs text-cogniva-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cogniva-primary py-2.5 text-sm font-semibold text-white shadow-glow transition hover:bg-cogniva-primaryHover"
          >
            {isRegister ? 'Create Account' : 'Sign In'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-cogniva-border bg-cogniva-bg/60 p-3 text-xs text-cogniva-muted">
          Frontend UI preview mode. Backend JWT authentication (`/api/v1/auth/*`) connects in
          Phases 3 &amp; 8.
        </div>

        <p className="mt-5 text-center text-xs text-cogniva-muted">
          {isRegister ? 'Already have an account? ' : 'New to Cogniva AI? '}
          <Link
            to={isRegister ? '/login' : '/register'}
            className="font-semibold text-cogniva-secondary hover:underline"
          >
            {isRegister ? 'Sign in' : 'Create one'}
          </Link>
        </p>
      </Card>
    </div>
  );
};
