
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Zap, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { env } from '../env'

export default function AuthPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const isLogin = location.pathname === '/login'

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        const endpoint = isLogin ? `${env.VITE_API_URL}/auth/login` : `${env.VITE_API_URL}/users`

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Something went wrong')
            }

            if (isLogin) {
                localStorage.setItem('token', data.token)
                navigate('/app')
            } else {
                // After signup, automatically log in
                const loginResponse = await fetch(`${env.VITE_API_URL}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                })
                const loginData = await loginResponse.json()
                if (loginResponse.ok) {
                    localStorage.setItem('token', loginData.token)
                    navigate('/app')
                } else {
                    navigate('/login')
                }
            }
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
            <div className="w-full max-w-[400px] space-y-8">
                {/* Logo & Header */}
                <div className="text-center space-y-2">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand mb-4 shadow-lg shadow-brand/20">
                        <Zap className="w-6 h-6 text-white fill-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">
                        {isLogin ? 'Welcome back' : 'Create your account'}
                    </h1>
                    <p className="text-zinc-500 text-sm">
                        {isLogin
                            ? "Enter your credentials to access your sessions"
                            : "Start your 14-day free trial today"}
                    </p>
                </div>

                {/* Form */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-zinc-200">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <div className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm font-medium">
                                {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-zinc-700 uppercase tracking-wider ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-brand transition-colors" />
                                <Input
                                    type="email"
                                    placeholder="name@company.com"
                                    className="pl-10 h-11 bg-zinc-50 border-zinc-200 focus:bg-white transition-all rounded-xl"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-zinc-700 uppercase tracking-wider ml-1">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-brand transition-colors" />
                                <Input
                                    type="password"
                                    placeholder="••••••••"
                                    className="pl-10 h-11 bg-zinc-50 border-zinc-200 focus:bg-white transition-all rounded-xl"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <Button
                            className="w-full h-11 bg-brand hover:bg-brand/90 text-white font-semibold rounded-xl shadow-md shadow-brand/10 transition-all active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100"
                            disabled={loading}
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <span className="flex items-center gap-2">
                                    {isLogin ? 'Sign In' : 'Create Account'}
                                    <ArrowRight className="w-4 h-4" />
                                </span>
                            )}
                        </Button>
                    </form>

                    <div className="mt-6 pt-6 border-t border-zinc-100 text-center">
                        <p className="text-sm text-zinc-500">
                            {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
                            <button
                                onClick={() => navigate(isLogin ? '/signup' : '/login')}
                                className="text-brand font-semibold hover:underline"
                            >
                                {isLogin ? 'Sign up' : 'Log in'}
                            </button>
                        </p>
                    </div>
                </div>

                {/* Footer Link */}
                <div className="text-center">
                    <button
                        onClick={() => navigate('/')}
                        className="text-xs text-zinc-400 hover:text-zinc-600 transition-colors"
                    >
                        &larr; Back to home
                    </button>
                </div>
            </div>
        </div>
    )
}
