import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import AuthShell from '@/components/admin/AuthShell';
import { btn, field } from '@/components/loom/Page';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      if (response.data.token) {
        const role = response.data.role;
        if (role === 'admin' || role === 'hr') {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('user', JSON.stringify(response.data));
          toast({ title: 'Login successful', description: 'Welcome to the admin panel!' });
          navigate('/admin/dashboard');
        } else {
          // Block viewers from admin
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          toast({
            title: 'Access denied',
            description: 'Your account does not have admin access.',
            variant: 'destructive',
          });
        }
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast({
        title: 'Login failed',
        description: error.response?.data?.message || 'Invalid email or password',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin Login | Speshway Solutions</title>
        <meta name="robots" content="noindex,nofollow" />
        <link rel="canonical" href="https://www.speshway.com/admin/login" />
      </Helmet>
      <AuthShell title="Admin sign in" intro="Manage the content on speshway.com.">
        <form onSubmit={handleSubmit} className="grid gap-5">
          <label htmlFor="email" className="grid gap-1.5 text-sm font-medium">
            Email
            <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required className={field} />
          </label>
          <div className="grid gap-1.5">
            <div className="flex items-baseline justify-between">
              <label htmlFor="password" className="text-sm font-medium">Password</label>
              <Link to="/admin/forgot-password" className="text-sm font-medium text-[hsl(var(--indigo))] underline-offset-4 hover:underline">Forgot password?</Link>
            </div>
            <div className="relative">
              <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required className={`${field} pr-12`} />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-[hsl(var(--ink-soft))] hover:text-[hsl(var(--ink))]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={isLoading} className={`${btn.primary} w-full`}>
            {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : 'Sign in'}
          </button>
        </form>
      </AuthShell>
    </>
  );
};

export default Login;
