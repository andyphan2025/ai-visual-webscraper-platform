import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import { Input } from '@/ui/input';
import { Button } from '@/ui/button';

type AuthView = 'login' | 'signup';

type AuthModalProps = {
    open: boolean;
    initialView?: AuthView;
    onClose: () => void;
};

export default function AuthModal({ open, initialView = 'login', onClose }: AuthModalProps) {
    const [view, setView] = useState<AuthView>(initialView);
    const [showPassword, setShowPassword] = useState(false);
    const [visible, setVisible] = useState(false);
    const [mounted, setMounted] = useState(false);
    const emailRef = useRef<HTMLInputElement>(null);

    // Sync view when modal re-opens with a different initialView
    useEffect(() => {
        if (open) setView(initialView)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open])

    // Handle mount/unmount with animation timing
    useEffect(() => {
        if (open) {
            setMounted(true)
            // Double rAF ensures the browser has painted `mounted` before enabling transition
            const t = requestAnimationFrame(() => {
                requestAnimationFrame(() => setVisible(true))
            })
            return () => cancelAnimationFrame(t)
        } else {
            setVisible(false)
            const t = setTimeout(() => setMounted(false), 250)
            return () => clearTimeout(t)
        }
    }, [open])


    // Focus email on open or view change
    useEffect(() => {
        if (visible) {
            const t = setTimeout(() => emailRef.current?.focus(), 50);
            return () => clearTimeout(t);
        }
    }, [visible, view]);

    // Keyboard & scroll lock
    useEffect(() => {
        if (!open) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
        document.documentElement.style.overflow = 'hidden';
        document.documentElement.style.paddingRight = `${scrollbarWidth}px`;
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.documentElement.style.overflow = '';
            document.documentElement.style.paddingRight = '';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, onClose]);

    if (!mounted) return null;

    return (
        <div className='fixed inset-0 z-[60] flex items-center justify-center px-4 py-6'>
            {/* Backdrop */}
            <div
                onClick={onClose}
                className='absolute inset-0 bg-brand/40 backdrop-blur-sm'
                style={{
                    opacity: visible ? 1 : 0,
                    transition: 'opacity 220ms ease',
                }}
            />

            {/* Panel */}
            <div
                role='dialog'
                aria-modal='true'
                aria-labelledby='auth-title'
                onClick={(e) => e.stopPropagation()}
                style={{
                    opacity: visible ? 1 : 0,
                    transform: visible ? 'translateY(0) scale(1)' : 'translateY(16px) scale(0.97)',
                    transition: 'opacity 1500ms cubic-bezier(0.16,1,0.3,1), transform 250ms cubic-bezier(0.16,1,0.3,1)',
                }}
                className='relative z-10 w-full max-w-[440px] rounded-[6px] border border-border bg-background px-7 py-8 shadow-2xl'
            >
                {/* Close */}
                <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    onClick={onClose}
                    aria-label='Close'
                    className='absolute right-4 top-4 rounded-full w-8 h-8 text-muted-foreground hover:text-foreground'
                >
                    <X className='h-4 w-4' />
                </Button>

                {/* ── LOGIN VIEW ── */}
                {view === 'login' && (
                    <>
                        <h2 id='auth-title' className='mb-6 text-center text-[22px] font-semibold text-foreground'>
                            Welcome back
                        </h2>

                        <form className='space-y-4' onSubmit={(e) => e.preventDefault()}>
                            {/* Email */}
                            <div>
                                <label htmlFor='login-email' className='mb-1.5 block text-[13px] font-medium text-foreground'>
                                    Email address
                                </label>
                                <Input
                                    ref={emailRef}
                                    id='login-email'
                                    type='email'
                                    autoComplete='email'
                                    placeholder='Enter your email address'
                                    className='h-11 text-[14px] focus-visible:ring-brand/20'
                                />
                            </div>

                            {/* Password */}
                            <div>
                                <div className='mb-1.5 flex items-center justify-between'>
                                    <label htmlFor='login-password' className='text-[13px] font-medium text-foreground'>
                                        Password
                                    </label>
                                    <Button
                                        type='button'
                                        variant='link'
                                        className='text-[13px] text-muted-foreground h-auto p-0 hover:text-foreground'
                                    >
                                        Forgot password?
                                    </Button>
                                </div>
                                <div className='relative'>
                                    <Input
                                        id='login-password'
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete='current-password'
                                        placeholder='Enter your password'
                                        className='h-11 text-[14px] pr-11 focus-visible:ring-brand/20'
                                    />
                                    <Button
                                        type='button'
                                        variant='ghost'
                                        size='icon'
                                        onClick={() => setShowPassword((v) => !v)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        className='absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 text-muted-foreground hover:text-foreground'
                                    >
                                        {showPassword ? <EyeOff className='h-4 w-4' /> : <Eye className='h-4 w-4' />}
                                    </Button>
                                </div>
                            </div>

                            <Button
                                type='submit'
                                className='mt-1 h-11 w-full rounded-[6px] bg-brand text-[14px] font-semibold text-primary-foreground hover:bg-brand-hover active:scale-[0.98]'
                            >
                                Log In
                            </Button>
                        </form>

                        <Divider />

                        <SSOButtons />

                        <p className='mt-6 text-center text-[13px] text-muted-foreground'>
                            Don&apos;t have an account yet?{' '}
                            <Button
                                type='button'
                                variant='link'
                                onClick={() => setView('signup')}
                                className='font-semibold text-foreground underline underline-offset-2 h-auto p-0 text-[13px]'
                            >
                                Sign up
                            </Button>
                        </p>
                    </>
                )}

                {/* ── SIGNUP VIEW ── */}
                {view === 'signup' && (
                    <>
                        <h2 id='auth-title' className='mb-6 text-center text-[22px] font-semibold text-foreground'>
                            Create your account
                        </h2>

                        <form className='space-y-4' onSubmit={(e) => e.preventDefault()}>
                            {/* Email */}
                            <div>
                                <label htmlFor='signup-email' className='mb-1.5 block text-[13px] font-medium text-foreground'>
                                    Email address
                                </label>
                                <Input
                                    ref={emailRef}
                                    id='signup-email'
                                    type='email'
                                    autoComplete='email'
                                    placeholder='Enter your email address'
                                    className='h-11 text-[14px] focus-visible:ring-brand/20'
                                />
                            </div>

                            <Button
                                type='submit'
                                className='mt-1 h-11 w-full rounded-[6px] bg-brand text-[14px] font-semibold text-primary-foreground hover:bg-brand-hover active:scale-[0.98]'
                            >
                                Create account
                            </Button>
                        </form>

                        <Divider />

                        {/* Signup SSO – Google + Apple only */}
                        <div className='space-y-3'>
                            <SSOButton
                                label='Continue with Google'
                                icon={
                                    <svg width='18' height='18' viewBox='0 0 18 18' aria-hidden='true'>
                                        <path d='M17.64 9.2c0-.63-.06-1.26-.18-1.87H9v3.54h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91C16.65 14.07 17.64 11.76 17.64 9.2Z' fill='#4285F4' />
                                        <path d='M9 18c2.43 0 4.47-.8 5.96-2.17l-2.91-2.26c-.8.54-1.82.86-3.05.86-2.34 0-4.32-1.58-5.02-3.71H1.98v2.33A9 9 0 0 0 9 18Z' fill='#34A853' />
                                        <path d='M3.98 10.72A5.4 5.4 0 0 1 3.7 9a5.4 5.4 0 0 1 .28-1.72V4.95H1.98A9 9 0 0 0 1 9c0 1.45.35 2.82.98 4.05l2-2.33Z' fill='#FBBC05' />
                                        <path d='M9 3.58c1.32 0 2.5.45 3.43 1.33l2.57-2.57C13.46.91 11.42 0 9 0A9 9 0 0 0 1.98 4.95l2 2.33C4.68 5.15 6.66 3.58 9 3.58Z' fill='#EA4335' />
                                    </svg>
                                }
                            />
                            <SSOButton
                                label='Continue with Apple'
                                icon={
                                    <svg width='18' height='18' viewBox='0 0 814 1000' aria-hidden='true' fill='currentColor'>
                                        <path d='M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-57.8-155.5-127.4C46 440.9 14.5 307.4 14.5 180.1c0-111.6 39.5-204.4 105-271.3 62.1-62.8 147.5-100.4 238.8-100.4 90.9 0 163.9 55.7 219.1 55.7 52.8 0 135.3-57.9 240.3-57.9 43.2 0 170.1 4.5 250.2 168.5zm-261.8-180.2c52.1-61.7 89-148.1 89-234.5 0-11.9-.6-24.2-2.6-34.3-85.5 3.2-185.7 56.5-245.8 127.8-49.4 56.5-94.6 143-94.6 230.7 0 12.5 2 25.1 2.6 28.9 5.8.6 13 1.3 19.5 1.3 77.3 0 169.4-51.4 231.9-119.9z' />
                                    </svg>
                                }
                            />
                        </div>

                        <p className='mt-6 text-center text-[13px] text-muted-foreground'>
                            Already have an account?{' '}
                            <Button
                                type='button'
                                variant='link'
                                onClick={() => setView('login')}
                                className='font-semibold text-foreground underline underline-offset-2 h-auto p-0 text-[13px]'
                            >
                                Log in
                            </Button>
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}

// ─── Shared sub-components ──────────────────────────────────────────────────

function Divider() {
    return (
        <div className='my-5 flex items-center gap-3'>
            <hr className='flex-1 border-border' />
            <span className='text-[11px] font-medium uppercase tracking-widest text-muted-foreground'>or</span>
            <hr className='flex-1 border-border' />
        </div>
    );
}

function SSOButtons() {
    return (
        <div className='space-y-3'>
            <SSOButton
                label='Continue with Google'
                icon={
                    <svg width='18' height='18' viewBox='0 0 18 18' aria-hidden='true'>
                        <path d='M17.64 9.2c0-.63-.06-1.26-.18-1.87H9v3.54h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91C16.65 14.07 17.64 11.76 17.64 9.2Z' fill='#4285F4' />
                        <path d='M9 18c2.43 0 4.47-.8 5.96-2.17l-2.91-2.26c-.8.54-1.82.86-3.05.86-2.34 0-4.32-1.58-5.02-3.71H1.98v2.33A9 9 0 0 0 9 18Z' fill='#34A853' />
                        <path d='M3.98 10.72A5.4 5.4 0 0 1 3.7 9a5.4 5.4 0 0 1 .28-1.72V4.95H1.98A9 9 0 0 0 1 9c0 1.45.35 2.82.98 4.05l2-2.33Z' fill='#FBBC05' />
                        <path d='M9 3.58c1.32 0 2.5.45 3.43 1.33l2.57-2.57C13.46.91 11.42 0 9 0A9 9 0 0 0 1.98 4.95l2 2.33C4.68 5.15 6.66 3.58 9 3.58Z' fill='#EA4335' />
                    </svg>
                }
            />
            <SSOButton
                label='Continue with Apple'
                icon={
                    <svg width='18' height='18' viewBox='0 0 814 1000' aria-hidden='true' fill='currentColor'>
                        <path d='M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-57.8-155.5-127.4C46 440.9 14.5 307.4 14.5 180.1c0-111.6 39.5-204.4 105-271.3 62.1-62.8 147.5-100.4 238.8-100.4 90.9 0 163.9 55.7 219.1 55.7 52.8 0 135.3-57.9 240.3-57.9 43.2 0 170.1 4.5 250.2 168.5zm-261.8-180.2c52.1-61.7 89-148.1 89-234.5 0-11.9-.6-24.2-2.6-34.3-85.5 3.2-185.7 56.5-245.8 127.8-49.4 56.5-94.6 143-94.6 230.7 0 12.5 2 25.1 2.6 28.9 5.8.6 13 1.3 19.5 1.3 77.3 0 169.4-51.4 231.9-119.9z' />
                    </svg>
                }
            />
            <SSOButton
                label='Continue with Binance'
                icon={
                    <svg width='18' height='18' viewBox='0 0 32 32' aria-hidden='true' fill='currentColor'>
                        <path d='M16 0L19.6 3.8L10.4 12.8L6.8 9L16 0Z' />
                        <path d='M21.6 6.3L25.2 10.1L10.4 24.5L6.8 20.7L21.6 6.3Z' />
                        <path d='M4.8 11.5L8.4 15.3L4.8 18.9L1.2 15.3L4.8 11.5Z' />
                        <path d='M27.2 11.5L30.8 15.3L27.2 18.9L23.6 15.3L27.2 11.5Z' />
                        <path d='M10.4 19.2L14 23L16 25.3L21.6 19.9L25.2 23.7L16 32L6.8 23L10.4 19.2Z' />
                    </svg>
                }
            />
            <SSOButton
                label='Continue with Wallet'
                icon={
                    <svg width='18' height='18' viewBox='0 0 24 24' aria-hidden='true' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
                        <rect x='1' y='4' width='22' height='16' rx='2' ry='2' />
                        <line x1='1' y1='10' x2='23' y2='10' />
                        <circle cx='17' cy='16' r='1.5' fill='currentColor' stroke='none' />
                    </svg>
                }
            />
        </div>
    );
}

function SSOButton({ label, icon }: { label: string; icon: React.ReactNode }) {
    return (
        <Button
            type='button'
            variant='outline'
            className='flex h-11 w-full items-center justify-center gap-3 rounded-[6px] text-[14px] font-medium'
        >
            <span className='flex h-5 w-5 shrink-0 items-center justify-center'>{icon}</span>
            {label}
        </Button>
    );
}
