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
import { getPublicSiteHref } from '../config/admin';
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
      <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#0d1025] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="absolute left-1/2 -translate-x-1/2 top-[-360px] h-[680px] w-[960px] rounded-full opacity-70"
            style={{
              backgroundImage:
                'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.55), rgba(239, 34, 58, 0))',
            }}
          />
        </div>
        <div className="relative z-10 flex items-center gap-3 border border-white/[0.14] bg-white/[0.05] px-5 py-3 text-sm text-[#c4cad4] backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
          <LoaderCircle className="h-4 w-4 animate-spin text-[#ef223a]" />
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0d1025] px-4 py-8 text-white sm:px-6 lg:py-12">
      {/* Website-matched #ef223a atmospheric glows */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -left-[14%] top-[-440px] h-[820px] w-[820px] rounded-full opacity-75"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.72), rgba(239, 34, 58, 0))',
          }}
        />
        <div
          className="absolute left-1/2 -translate-x-1/2 top-[-460px] h-[780px] w-[860px] rounded-full opacity-65"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.65), rgba(239, 34, 58, 0))',
          }}
        />
        <div
          className="absolute -right-[14%] top-[-420px] h-[820px] w-[820px] rounded-full opacity-75"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.72), rgba(239, 34, 58, 0))',
          }}
        />
        <div
          className="absolute left-1/2 -translate-x-1/2 bottom-[-260px] h-[380px] w-[110%] max-w-[1400px] rounded-full opacity-60"
          style={{
            backgroundImage:
              'radial-gradient(closest-side at 50% 50%, rgba(239, 34, 58, 0.52), rgba(239, 34, 58, 0))',
          }}
        />
      </div>

      <section className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-none border border-white/[0.16] bg-white/[0.045] shadow-[0_30px_90px_-30px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl lg:min-h-[680px] lg:grid-cols-[1.08fr_0.92fr]">
        <div className="relative flex flex-col justify-between overflow-hidden border-b border-white/[0.12] p-6 sm:p-10 lg:border-b-0 lg:border-r lg:p-14">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-white/[0.03] to-transparent" />
          </div>

          <div className="relative">
            <img src="/lodonsoft-wordmark.png" alt="Lodonsoft" className="h-auto w-40" />
            <div className="mt-16 max-w-xl sm:mt-20">
              <div className="mb-5 inline-flex items-center gap-2 rounded-none border border-white/[0.14] bg-white/[0.05] px-3 py-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-[#c4cad4]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ef223a] shadow-[0_0_12px_rgba(239,34,58,0.85)]" />
                Lodonsoft · Yönetim alanı
              </div>
              <h1 className="text-3xl font-bold leading-[1.12] tracking-[-0.04em] text-[#f7f8f8] sm:text-4xl lg:text-[3.15rem]">
                İşinizin tüm kontrolü,
                <span className="block text-[#8a8f98]">tek bir merkezde.</span>
              </h1>
              <p className="mt-5 max-w-md text-sm leading-7 text-[#c4cad4]/80 sm:text-base">
                Günlük operasyonları sadeleştirin. Talepleri takip edin, hizmetlerinizi yönetin ve
                faturalarınızı güvenle oluşturun.
              </p>
            </div>
          </div>

          <div className="relative mt-10 grid gap-2.5 sm:grid-cols-3 lg:mt-14 lg:grid-cols-1">
            <div className="flex items-center gap-3 rounded-none border border-white/[0.12] bg-white/[0.04] px-3.5 py-3 backdrop-blur-md">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-none border border-white/[0.14] bg-white/[0.06] text-white">
                <Layers3 className="h-4 w-4" />
              </span>
              <span className="text-xs font-medium text-[#e2e8f0]">Portföy & hizmetler</span>
            </div>
            <div className="flex items-center gap-3 rounded-none border border-white/[0.12] bg-white/[0.04] px-3.5 py-3 backdrop-blur-md">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-none border border-white/[0.14] bg-white/[0.06] text-white">
                <CalendarDays className="h-4 w-4" />
              </span>
              <span className="text-xs font-medium text-[#e2e8f0]">Randevu & teklif takibi</span>
            </div>
            <div className="flex items-center gap-3 rounded-none border border-white/[0.12] bg-white/[0.04] px-3.5 py-3 backdrop-blur-md">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-none border border-white/[0.14] bg-white/[0.06] text-white">
                <FileText className="h-4 w-4" />
              </span>
              <span className="text-xs font-medium text-[#e2e8f0]">Fatura yönetimi</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-center bg-[#0d1025]/35 p-6 sm:p-10 lg:p-14">
          <div className="mb-9 flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#8a8f98]">
                Yönetici erişimi
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#f7f8f8] sm:text-[1.75rem]">
                Hoş geldiniz
              </h2>
            </div>
          </div>

          <div className="mb-6 flex items-start gap-3 rounded-none border border-white/[0.12] bg-white/[0.04] p-3.5 backdrop-blur-md">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-none bg-white text-[#050506]">
              <LockKeyhole className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-[#f7f8f8]">Yönetici hesabınızla devam edin</p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#8a8f98]">
                Bu alan yalnızca yetkili ekip üyelerine açıktır.
              </p>
            </div>
          </div>

          {portalState === 'unavailable' && (
            <div role="alert" className="mb-5 rounded-none border border-amber-300/25 bg-amber-300/[0.07] p-4 text-xs leading-relaxed text-amber-100/90 backdrop-blur-md">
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
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8a8f98]">Kullanıcı adı</span>
              <input
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Kullanıcı adınızı girin"
                className="w-full rounded-none border border-white/[0.12] bg-white/[0.04] px-4 py-3.5 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] outline-none transition hover:bg-white/[0.06] focus:border-white/[0.32] focus:bg-white/[0.08]"
              />
            </label>

            <label className="block space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8a8f98]">Parola</span>
              <input
                autoComplete="current-password"
                required
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Parolanızı girin"
                className="w-full rounded-none border border-white/[0.12] bg-white/[0.04] px-4 py-3.5 text-sm text-[#f7f8f8] placeholder:text-[#8a8f98] outline-none transition hover:bg-white/[0.06] focus:border-white/[0.32] focus:bg-white/[0.08]"
              />
            </label>

            {errorMessage && portalState !== 'unavailable' && (
              <div role="alert" className="flex items-start gap-2.5 rounded-none border border-[#ef223a]/35 bg-[#ef223a]/10 p-3.5 text-xs leading-relaxed text-red-200 backdrop-blur-md">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ef223a]" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-linear-primary group flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-none px-4 py-3.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef223a] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />}
              Güvenli giriş yap
              {!isSubmitting && <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />}
            </button>
          </form>

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/[0.12] pt-5">
            <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#8a8f98]">
              Lodonsoft · Admin
            </span>
            <a
              href={getPublicSiteHref()}
              className="inline-flex items-center gap-1.5 text-xs text-[#c4cad4] transition hover:text-white"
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
