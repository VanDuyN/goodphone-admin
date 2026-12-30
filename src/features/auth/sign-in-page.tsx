import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Navigate, useLocation } from 'react-router';
import { z } from 'zod';
import { signIn } from '@/api/auth';
import { errorText } from '@/components/error-text';
import { Field } from '@/components/field';
import { useFieldText } from '@/components/form-error';
import { LanguageSwitch } from '@/components/language-switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSession } from '@/stores/session';

const schema = z.object({
  email: z.string().trim().pipe(z.email('signIn.emailInvalid')),
  password: z.string().min(1, 'signIn.passwordMissing'),
});

export function SignInPage() {
  const { t } = useTranslation();
  const fieldText = useFieldText();
  const location = useLocation();
  const signedIn = useSession((state) => state.refreshToken !== null);
  const reason = useSession((state) => state.reason);
  const [visible, setVisible] = useState(false);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });
  const mutation = useMutation({ mutationFn: signIn, meta: { inline: true } });
  const { errors } = form.formState;

  useEffect(() => {
    document.title = `${t('signIn.title')} · Good Phone Admin`;
  }, [t]);

  if (signedIn) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? '/'} replace />;
  }

  const VisibilityIcon = visible ? EyeOff : Eye;
  return (
    <main className="flex min-h-dvh flex-col bg-shell">
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="flex w-full max-w-sm flex-col gap-5 rounded-lg bg-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <img src="/logo.webp" alt="" className="size-12" />
            <h1 className="text-xl leading-tight font-semibold">{t('signIn.title')}</h1>
          </div>
          <p className="text-muted-foreground">{t('signIn.intro')}</p>
          {reason && !mutation.isPending && !mutation.error && (
            <p role="status" className="rounded-md bg-warning-soft px-3 py-2 text-warning">
              {t(`signIn.reason.${reason}`)}
            </p>
          )}
          <form
            noValidate
            className="flex flex-col gap-4"
            onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
          >
            <Field label={t('signIn.email')} error={fieldText(errors.email)}>
              <Input
                type="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                {...form.register('email')}
              />
            </Field>
            <div className="relative">
              <Field label={t('signIn.password')} error={fieldText(errors.password)}>
                <Input
                  type={visible ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="pr-11"
                  {...form.register('password')}
                />
              </Field>
              <button
                type="button"
                aria-label={visible ? t('signIn.hide') : t('signIn.show')}
                onClick={() => setVisible(!visible)}
                className="absolute top-7 right-1 grid size-8 place-items-center rounded-sm text-muted-foreground hover:bg-muted pointer-coarse:size-10"
              >
                <VisibilityIcon className="size-4" aria-hidden />
              </button>
            </div>
            {mutation.error && (
              <p role="alert" className="text-destructive">
                {errorText(t, mutation.error)}
              </p>
            )}
            <Button type="submit" pending={mutation.isPending}>
              {mutation.isPending ? t('signIn.submitting') : t('signIn.submit')}
            </Button>
          </form>
          <LanguageSwitch />
        </div>
      </div>
    </main>
  );
}
