import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  FileText,
  Layers3,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AdminDashboard } from './AdminDashboard';
import { InvoiceModal } from './InvoiceModal';

type PortalState = 'checking' | 'signed-out' | 'signed-in' | 'unavailable';

async function getResponseError(response: Response): Promise<string> {
  const payload: unknown = await response.json().catch(() => null);
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'error' in payload &&
    typeof payload.error === 'string'
  ) {
    return payload.error;
  }
  return `İstek başarısız oldu (${response.status}).`;
}

export const AdminPortal: React.FC = () => {
  const { reloadAdminData, clearAdminData } = useApp();
  const [portalState, setPortalState] = useState<PortalState>('checking');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const response = await fetch('/api/admin/session', {
          cache: 'no-store',
          credentials: 'same-origin',
        });

        if (response.status === 401) {
          if (active) setPortalState('signed-out');
          return;
        }
        if (response.status === 503) {
          if (active) {
            setErrorMessage('Yönetici girişi sunucuda yapılandırılmamış.');
            setPortalState('unavailable');
          }
          return;
        }
        if (!response.ok) throw new Error(await getResponseError(response));

        await reloadAdminData();
        if (active) setPortalState('signed-in');
      } catch (error) {
        if (!active) return;
        setErrorMessage(error instanceof Error ? error.message : 'Yönetim verileri yüklenemedi.');
        setPortalState('signed-out');
      }
    };

    void checkSession();
    return () => {
      active = false;
    };
  }, [reloadAdminData]);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const message =
          response.status === 503
            ? 'Yönetici girişi sunucuda yapılandırılmamış.'
            : await getResponseError(response);
        if (response.status === 503) setPortalState('unavailable');
        throw new Error(message);
      }

      await reloadAdminData();
      setPassword('');
      setPortalState('signed-in');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Giriş yapılamadı.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
      if (!response.ok) throw new Error(await getResponseError(response));
      clearAdminData();
      setPortalState('signed-out');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Oturum kapatılamadı.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (portalState === 'checking') {
    return (
      <main className="grid min-h-screen place-items-center bg-[#050506] text-white">
        <div className="flex items-center gap-3 text-sm text-zinc-400">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          Güvenli oturum kontrol ediliyor…
        </div>
      </main>
    );
  }

  if (portalState === 'signed-in') {
    return (
      <>
        <AdminDashboard onLogout={handleLogout} logoutError={errorMessage} />
        <InvoiceModal />
      </>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-x-clip bg-[#050506] px-4 py-8 text-white sm:px-6 lg:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-48 -top-48 h-[34rem] w-[34rem] rounded-full bg-white/[0.045] blur-[130px]" />
        <div className="absolute -bottom-56 -right-32 h-[38rem] w-[38rem] rounded-full bg-[#aab4c3]/[0.07] blur-[150px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_82%)]" />
      </div>

      <section className="relative grid w-full max-w-6xl overflow-hidden rounded-none border border-white/[0.1] bg-[#090a0d]/95 shadow-[0_40px_140px_-50px_rgba(0,0,0,0.95)] backdrop-blur-2xl lg:min-h-[680px] lg:grid-cols-[1.08fr_0.92fr]">
        <div className="relative flex flex-col justify-between overflow-hidden border-b border-white/[0.08] p-6 sm:p-10 lg:border-b-0 lg:border-r lg:p-14">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -right-28 top-24 h-80 w-80 rounded-full bg-white/[0.035] blur-[100px]" />
            <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-white/[0.025] to-transparent" />
          </div>

          <div className="relative">
            <img src="/lodonsoft-wordmark.png" alt="Lodonsoft" className="h-auto w-40" />
            <div className="mt-16 max-w-xl sm:mt-20">
              <div className="mb-5 inline-flex items-center gap-2 rounded-none border border-white/[0.12] bg-white/[0.035] px-3 py-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.6)]" />
                Lodonsoft · Yönetim alanı
              </div>
              <h1 className="text-3xl font-semibold leading-[1.12] tracking-[-0.045em] sm:text-4xl lg:text-[3.25rem]">
                İşinizin tüm kontrolü,
                <span className="block text-zinc-500">tek bir merkezde.</span>
              </h1>
              <p className="mt-5 max-w-md text-sm leading-7 text-zinc-400 sm:text-base">
                Günlük operasyonları sadeleştirin. Talepleri takip edin, hizmetlerinizi yönetin ve
                faturalarınızı güvenle oluşturun.
              </p>
            </div>
          </div>

          <div className="relative mt-10 grid gap-2.5 sm:grid-cols-3 lg:mt-14 lg:grid-cols-1">
            <div className="flex items-center gap-3 rounded-none border border-white/[0.07] bg-black/20 px-3.5 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-none border border-white/[0.08] bg-white/[0.04] text-zinc-200">
                <Layers3 className="h-4 w-4" />
              </span>
              <span className="text-xs font-medium text-zinc-300">Portföy & hizmetler</span>
            </div>
            <div className="flex items-center gap-3 rounded-none border border-white/[0.07] bg-black/20 px-3.5 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-none border border-white/[0.08] bg-white/[0.04] text-zinc-200">
                <CalendarDays className="h-4 w-4" />
              </span>
              <span className="text-xs font-medium text-zinc-300">Randevu & teklif takibi</span>
            </div>
            <div className="flex items-center gap-3 rounded-none border border-white/[0.07] bg-black/20 px-3.5 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-none border border-white/[0.08] bg-white/[0.04] text-zinc-200">
                <FileText className="h-4 w-4" />
              </span>
              <span className="text-xs font-medium text-zinc-300">Fatura yönetimi</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
          <div className="mb-9 flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-500">
                Yönetici erişimi
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
                Hoş geldiniz
              </h2>
            </div>
          </div>

          <div className="mb-6 flex items-start gap-3 rounded-none border border-white/[0.08] bg-white/[0.025] p-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-none bg-white text-[#090a0d]">
              <LockKeyhole className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-zinc-200">Yönetici hesabınızla devam edin</p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
                Bu alan yalnızca yetkili ekip üyelerine açıktır.
              </p>
            </div>
          </div>

          {portalState === 'unavailable' && (
            <div role="alert" className="mb-5 rounded-none border border-amber-300/20 bg-amber-300/[0.055] p-4 text-xs leading-relaxed text-amber-100/90">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
                <span>{errorMessage || 'Yönetici girişi sunucuda yapılandırılmamış.'}</span>
              </div>
              <p className="mt-2.5 pl-6 text-[11px] text-amber-100/65">
                Sunucuda ADMIN_USERNAME, en az 16 karakterli ADMIN_PASSWORD ve en az 32 karakterli
                ADMIN_SESSION_SECRET tanımlanmalıdır.
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <label className="block space-y-2">
              <span className="text-xs font-medium text-zinc-300">Kullanıcı adı</span>
              <input
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Kullanıcı adınızı girin"
                className="w-full rounded-none border border-white/[0.1] bg-[#050506] px-4 py-3.5 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-white/30 focus:ring-4 focus:ring-white/[0.04]"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-xs font-medium text-zinc-300">Parola</span>
              <input
                autoComplete="current-password"
                required
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Parolanızı girin"
                className="w-full rounded-none border border-white/[0.1] bg-[#050506] px-4 py-3.5 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-white/30 focus:ring-4 focus:ring-white/[0.04]"
              />
            </label>

            {errorMessage && portalState !== 'unavailable' && (
              <div role="alert" className="flex items-start gap-2.5 rounded-none border border-red-400/20 bg-red-400/[0.06] p-3.5 text-xs leading-relaxed text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="group flex w-full items-center justify-center gap-2.5 rounded-none bg-white px-4 py-3.5 text-sm font-semibold text-black transition hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />}
              Güvenli giriş yap
              {!isSubmitting && <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />}
            </button>
          </form>

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-600">
              Lodonsoft · Admin
            </span>
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-500 transition hover:text-white"
            >
              Ana siteye dön
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};
