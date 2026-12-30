import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { hasCode } from '@/api/errors';
import { deleteProduct, productQuery, updateProduct } from '@/api/products';
import type { Product, ProductPatch } from '@/api/types';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { errorText } from '@/components/error-text';
import { showServerErrors } from '@/components/form-error';
import { LeaveGuard } from '@/components/leave-guard';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
import { ErrorState, ListSkeleton } from '@/components/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatMoney, formatNumber } from '@/lib/format';
import { ProductFields } from './product-fields';
import { ProductHistory } from './product-history';
import { ProductPictures } from './product-pictures';
import { changesSince, productSchema, SERVER_FIELDS, toValues } from './product-schema';

export function ProductPage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const query = useQuery(productQuery(id));
  if (query.data) return <ProductEditor key={id} product={query.data} />;
  return (
    <>
      <PageHeader
        title={t('products.title')}
        parent={{ to: '/products', label: t('products.title') }}
      />
      <div className="rounded-lg border bg-card">
        {query.error ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <ListSkeleton />
        )}
      </div>
    </>
  );
}

function ProductEditor({ product }: { product: Product }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState(false);
  const gone = useRef(false);

  // The product the form was filled from. It follows the server only while nothing is typed, so
  // that a save compares with what the visitor saw.
  const [base, setBase] = useState(product);
  const form = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: toValues(product),
  });
  const { isDirty } = form.formState;
  const { reset } = form;
  useEffect(() => {
    if (isDirty || base === product) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- form and base move together
    setBase(product);
    reset(toValues(product));
  }, [product, base, isDirty, reset]);
  const unsaved = useCallback(() => !gone.current && isDirty, [isDirty]);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['products'] });
    void queryClient.invalidateQueries({ queryKey: ['stats'] });
  };
  const save = useMutation({
    meta: { inline: true },
    mutationFn: (patch: ProductPatch) => updateProduct(product.id, patch),
    onSuccess: (changed) => {
      queryClient.setQueryData(['products', 'detail', product.id], changed);
      setBase(changed);
      reset(toValues(changed));
      toast.success(t('products.saved'));
      refresh();
    },
    onError: async (error) => {
      if (!hasCode(error, 'STOCK_CHANGED')) {
        showServerErrors(error, SERVER_FIELDS, form.setError);
        return;
      }
      // Show the stock there is now; the rest of what was typed stays.
      const fresh = await queryClient.fetchQuery({ ...productQuery(product.id), staleTime: 0 });
      setBase((before) => ({ ...before, stock: fresh.stock }));
      form.resetField('stock', { defaultValue: fresh.stock });
      form.setError('stock', { message: 'errors.code.STOCK_CHANGED' });
    },
  });
  const remove = useMutation({
    meta: { inline: true },
    mutationFn: () => deleteProduct(product.id),
    onSuccess: () => {
      gone.current = true;
      toast.success(t('products.deleted', { name: product.name }));
      void navigate('/products', { replace: true });
      queryClient.removeQueries({ queryKey: ['products', 'detail', product.id] });
      refresh();
    },
  });

  const submit = form.handleSubmit((values) => {
    const patch = changesSince(base, values);
    if (Object.keys(patch).length === 0) {
      reset(toValues(base));
      toast(t('products.nothingToSave'));
    } else save.mutate(patch);
  });

  return (
    <>
      <PageHeader
        title={product.name}
        parent={{ to: '/products', label: t('products.title') }}
        aside={
          product.isHidden ? (
            <Badge>{t('products.hidden')}</Badge>
          ) : (
            <Badge tone="success">{t('products.visible')}</Badge>
          )
        }
        detail={
          <span className="flex flex-wrap gap-x-4">
            <span>
              {t('products.sold')}: {formatNumber(product.sold)}
            </span>
            {product.ratingCount > 0 && (
              <Link to={`/reviews?product=${product.id}`} className="text-primary hover:underline">
                {t('products.ratingValue', {
                  rating: formatNumber(product.rating),
                  total: formatNumber(product.ratingCount),
                })}
              </Link>
            )}
          </span>
        }
        actions={
          <Button variant="destructiveOutline" onClick={() => setDeleting(true)}>
            {t('common.delete')}
          </Button>
        }
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <form noValidate onSubmit={submit} className="flex min-w-0 flex-col gap-5">
          <ProductFields form={form} />
          <div className="sticky bottom-0 z-20 -mx-1 flex flex-wrap items-center gap-3 border-t bg-background px-1 py-3">
            <Button type="submit" pending={save.isPending}>
              {t('common.save')}
            </Button>
            {save.error && !hasCode(save.error, 'STOCK_CHANGED') && (
              <p role="alert" className="text-destructive">
                {errorText(t, save.error)}
              </p>
            )}
          </div>
        </form>
        <div className="flex min-w-0 flex-col gap-5">
          <ProductPictures product={product} />
          {product.versions.length > 0 && (
            <Panel title={t('products.otherVersions')}>
              <ul className="flex flex-col gap-2">
                {product.versions.map((version) => (
                  <li key={version.id} className="flex justify-between gap-3">
                    {version.id === product.id ? (
                      <span className="font-medium">{version.versionName}</span>
                    ) : (
                      <Link to={`/products/${version.id}`} className="text-primary hover:underline">
                        {version.versionName}
                      </Link>
                    )}
                    <span className="whitespace-nowrap">{formatMoney(version.price)}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          <ProductHistory id={product.id} />
        </div>
      </div>
      <ConfirmDialog
        open={deleting}
        onClose={() => {
          setDeleting(false);
          remove.reset();
        }}
        title={t('products.deleteTitle', { name: product.name })}
        description={t('products.deleteDetail')}
        confirmLabel={t('common.delete')}
        destructive
        pending={remove.isPending}
        error={remove.error ? errorText(t, remove.error) : undefined}
        onConfirm={() => remove.mutate()}
      />
      <LeaveGuard when={unsaved} />
    </>
  );
}
