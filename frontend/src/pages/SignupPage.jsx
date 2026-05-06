import React, {
  useState,
} from 'react';

import {
  Link,
  useNavigate,
} from 'react-router-dom';

import { motion } from 'framer-motion';

import {
  CheckSquare,
  User,
  Mail,
  Lock,
  ArrowRight,
} from 'lucide-react';

import { Button } from '../components/ui/Button';

import { Input } from '../components/ui/Input';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/Card';

function SignupPage() {
  const [name, setName] =
    useState('');

  const [email, setEmail] =
    useState('');

  const [password, setPassword] =
    useState('');

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState('');

  const navigate =
    useNavigate();

  // =====================================
  // SIGNUP
  // =====================================

  const handleSubmit = async (
    e
  ) => {
    e.preventDefault();

    setLoading(true);

    setError('');

    try {
      const res = await fetch(
        '/api/auth/signup',
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json',
          },

          credentials:
            'include',

          body: JSON.stringify({
            name,
            email,
            password,
          }),
        }
      );

      const data =
        await res.json();

      if (!res.ok) {
        setError(
          data.error ||
            'Signup failed'
        );

        return;
      }

      navigate('/login');
    } catch (err) {
      console.error(err);

      setError(
        'Server connection failed'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#0B0D11] relative overflow-hidden">
      {/* BACKGROUND */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-5%] right-[-5%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full"></div>

        <div className="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full"></div>

        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.03]"
          style={{
            backgroundImage:
              'radial-gradient(circle, #fff 1px, transparent 1px)',

            backgroundSize:
              '40px 40px',
          }}
        ></div>
      </div>

      {/* CARD */}
      <motion.div
        initial={{
          opacity: 0,
          y: 20,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.6,
          ease: 'easeOut',
        }}
        className="w-full max-w-md relative z-10"
      >
        {/* LOGO */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-4 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 mb-6 shadow-2xl">
            <CheckSquare className="w-10 h-10 text-primary shadow-[0_0_20px_rgba(79,70,229,0.5)]" />
          </div>

          <h2 className="text-4xl font-display font-black text-white tracking-tighter uppercase mb-2">
            TEAM
            <span className="text-primary italic">
              SYNC
            </span>
          </h2>

          <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em]">
            Create Your Workspace
          </p>
        </div>

        {/* FORM CARD */}
        <Card className="bg-white/5 backdrop-blur-2xl border-white/10 shadow-2xl rounded-[32px] overflow-hidden">
          <CardHeader className="pt-10 px-10 pb-6 text-center">
            <CardTitle className="text-2xl font-display font-black text-white uppercase tracking-tight">
              New Registration
            </CardTitle>

            <CardDescription className="text-slate-400 font-medium pt-2">
              Create your account to
              join or manage teams.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-10 pb-10">
            <form
              onSubmit={
                handleSubmit
              }
              className="space-y-4"
            >
              {/* ERROR */}
              {error && (
                <motion.div
                  initial={{
                    opacity: 0,
                    x: -10,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  className="p-4 text-xs text-rose-400 bg-rose-500/10 rounded-2xl border border-rose-500/20 font-bold uppercase tracking-widest text-center"
                >
                  {error}
                </motion.div>
              )}

              {/* NAME */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                  Full Name
                </label>

                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-primary transition-colors" />

                  <Input
                    type="text"
                    placeholder="Enter full name"
                    value={name}
                    onChange={(e) =>
                      setName(
                        e.target.value
                      )
                    }
                    className="pl-12 bg-white/5 border-white/5 h-12 rounded-2xl text-white placeholder:text-slate-600 focus:bg-white/10 transition-all font-medium"
                    required
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                  Email Address
                </label>

                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-primary transition-colors" />

                  <Input
                    type="email"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) =>
                      setEmail(
                        e.target.value
                      )
                    }
                    className="pl-12 bg-white/5 border-white/5 h-12 rounded-2xl text-white placeholder:text-slate-600 focus:bg-white/10 transition-all font-medium"
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                  Password
                </label>

                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-primary transition-colors" />

                  <Input
                    type="password"
                    placeholder="Create password"
                    value={password}
                    onChange={(e) =>
                      setPassword(
                        e.target.value
                      )
                    }
                    className="pl-12 bg-white/5 border-white/5 h-12 rounded-2xl text-white placeholder:text-slate-600 focus:bg-white/10 transition-all font-medium"
                    required
                    minLength={6}
                  />
                </div>
              </div>

              {/* BUTTON */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest text-[11px] shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all mt-6 group"
              >
                {loading
                  ? 'Creating Account...'
                  : 'Create Account'}

                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </form>
          </CardContent>

          {/* FOOTER */}
          <div className="bg-white/5 px-10 py-6 border-t border-white/5 text-center">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest leading-loose">
              Already have an
              account?{' '}
              <Link
                to="/login"
                className="text-primary hover:text-indigo-400 transition-colors underline underline-offset-4"
              >
                Login Here
              </Link>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

export default SignupPage;