import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { createProduct } from '@/api/products';
import { errorText } from '@/components/error-text';
import { FileButton } from '@/components/file-button';
import { showServerErrors } from '@/components/form-error';
import { LeaveGuard } from '@/components/leave-guard';
import { PageHeader } from '@/components/page-header';
import { Panel } from '@/components/panel';
import { ProductImage } from '@/components/product-image';
import { Button } from '@/components/ui/button';
import { IMAGE_ACCEPT, imageProblem } from './image-file';
import { ProductFields } from './product-fields';
import { NEW_PRODUCT, productSchema, SERVER_FIELDS, toInput } from './product-schema';

export function NewProductPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [image, setImage] = useState<File | null>(null);
  const [problem, setProblem] = useState<ReturnType<typeof imageProblem>>(null);
  const form = useForm({ resolver: zodResolver(productSchema), defaultValues: NEW_PRODUCT });
  const { isDirty } = form.formState;

  const saved = useRef(false);
  const unsaved = useCallback(
    () => !saved.current && (isDirty || image !== null),
    [isDirty, image],
  );
  const create = useMutation({
    meta: { inline: true },
    mutationFn: (input: Parameters<typeof toInput>[0]) => createProduct(toInput(input), image),
    onSuccess: (product) => {
      saved.current = true;
      queryClient.setQueryData(['products', 'detail', product.id], product);
      void queryClient.invalidateQueries({ queryKey: ['products'] });
      void queryClient.invalidateQueries({ queryKey: ['stats'] });
      toast.success(t('products.created', { name: product.name }));
      void navigate(`/products/${product.id}`, { replace: true });
    },
    onError: (error) => showServerErrors(error, SERVER_FIELDS, form.setError),
  });

  return (
    <>
      <PageHeader
        title={t('products.add')}
        parent={{ to: '/products', label: t('products.title') }}
      />
      <form
        noValidate
        onSubmit={form.handleSubmit((values) => create.mutate(values))}
        className="flex max-w-4xl flex-col gap-5"
      >
        <ProductFields form={form} />
        <Panel title={t('products.image')} detail={t('products.imageHint')}>
          <div className="flex flex-wrap items-center gap-4">
            <Preview file={image} />
            <div className="flex flex-wrap gap-2">
              <FileButton
                label={image ? t('products.changeImage') : t('products.pickImage')}
                accept={IMAGE_ACCEPT}
                onFile={(file) => {
                  const wrong = imageProblem(file);
                  setProblem(wrong);
                  if (!wrong) setImage(file);
                }}
              />
              {image && (
                <Button variant="ghost" onClick={() => setImage(null)}>
                  {t('products.removePicked')}
                </Button>
              )}
            </div>
          </div>
          {problem && (
            <p role="alert" className="mt-3 text-destructive">
              {t(problem)}
            </p>
          )}
          <p className="mt-3 text-muted-foreground">{t('products.photosAfterCreate')}</p>
        </Panel>
        {create.error && (
          <p role="alert" className="text-destructive">
            {errorText(t, create.error)}
          </p>
        )}
        <div>
          <Button type="submit" pending={create.isPending}>
            {t('products.add')}
          </Button>
        </div>
      </form>
      <LeaveGuard when={unsaved} />
    </>
  );
}

function Preview({ file }: { file: File | null }) {
  const { t } = useTranslation();
  const [address, setAddress] = useState<string | null>(null);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address must be released again
    setAddress(url);
    return () => {
      setAddress(null);
      URL.revokeObjectURL(url);
    };
  }, [file]);
  return (
    <ProductImage
      path={address}
      alt={address ? t('products.image') : ''}
      className="size-28 rounded-md border"
    />
  );
}
