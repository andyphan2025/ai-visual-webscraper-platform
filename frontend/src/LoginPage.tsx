import { useNavigate } from 'react-router-dom'
import { Github, Mail, Command } from 'lucide-react'
import { Button } from './components/ui/button'
import { Input } from './components/ui/input'
import { ChatDemo } from './components/ChatDemo'

export default function LoginPage() {
    const navigate = useNavigate()

    const handleLogin = (provider: string) => {
        console.log(`Logging in with ${provider}`)
        // Simulating login delay
        setTimeout(() => {
            navigate('/app')
        }, 500)
    }

    return (
        <div className="min-h-screen grid lg:grid-cols-2 bg-background text-foreground">
            {/* Left Side - Visual Demo */}
            <div className="hidden lg:flex flex-col justify-center items-center bg-zinc-900 border-r border-border/40 relative overflow-hidden p-8">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zinc-800/50 via-zinc-900 to-zinc-950 z-0" />

                <div className="z-10 w-full max-w-lg space-y-8">
                    <div className="text-center space-y-2">
                        <h2 className="text-3xl font-bold tracking-tight text-white">Automate the Web Visually</h2>
                        <p className="text-muted-foreground text-lg">Control remote browsers with natural language and see it happen in real-time.</p>
                    </div>

                    <div className="bg-background/5 p-6 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-sm">
                        <ChatDemo />
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="flex flex-col justify-center items-center p-8 bg-background">
                <div className="w-full max-w-sm space-y-6">
                    <div className="flex flex-col space-y-2 text-center">
                        <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center mx-auto mb-2">
                            <Command className="w-6 h-6 text-primary-foreground" />
                        </div>
                        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
                        <p className="text-sm text-muted-foreground">Sign in to your account to continue</p>
                    </div>

                    <div className="grid gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            <Button variant="outline" onClick={() => handleLogin('github')} className="w-full">
                                <Github className="mr-2 h-4 w-4" /> Github
                            </Button>
                            <Button variant="outline" onClick={() => handleLogin('google')} className="w-full">
                                <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path></svg>
                                Google
                            </Button>
                        </div>
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-background px-2 text-muted-foreground">
                                    Or continue with
                                </span>
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <div className="grid gap-1">
                                <Input
                                    id="email"
                                    placeholder="name@example.com"
                                    type="email"
                                    autoCapitalize="none"
                                    autoComplete="email"
                                    autoCorrect="off"
                                />
                            </div>
                            <Button onClick={() => handleLogin('email')}>
                                <Mail className="mr-2 h-4 w-4" /> Sign In with Email
                            </Button>
                        </div>
                    </div>
                    <p className="px-8 text-center text-sm text-muted-foreground">
                        By clicking continue, you agree to our{" "}
                        <a href="/terms" className="underline underline-offset-4 hover:text-primary">
                            Terms of Service
                        </a>{" "}
                        and{" "}
                        <a href="/privacy" className="underline underline-offset-4 hover:text-primary">
                            Privacy Policy
                        </a>
                        .
                    </p>
                </div>
            </div>
        </div>
    )
}
