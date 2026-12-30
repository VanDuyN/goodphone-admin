import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { addPhoto, deletePhoto, replaceImage } from '@/api/products';
import type { Product } from '@/api/types';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { errorText } from '@/components/error-text';
import { FileButton } from '@/components/file-button';
import { Panel } from '@/components/panel';
import { ProductImage } from '@/components/product-image';
import { Button } from '@/components/ui/button';
import { IMAGE_ACCEPT, imageProblem } from './image-file';

const MAX_PHOTOS = 8;

/** The pictures of a product. Unlike the form, each change is kept as soon as it is made. */
export function ProductPictures({ product }: { product: Product }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState<string | null>(null);
  const { id, photos } = product;

  const show = (changed: Product) => {
    queryClient.setQueryData(['products', 'detail', id], changed);
    return queryClient.invalidateQueries({ queryKey: ['products'] });
  };
  const main = useMutation({
    mutationFn: (file: File) => replaceImage(id, file),
    onSuccess: (changed) => {
      toast.success(t('products.imageSaved'));
      return show(changed);
    },
  });
  const add = useMutation({
    mutationFn: (file: File) => addPhoto(id, file),
    onSuccess: (changed) => {
      toast.success(t('products.photoAdded'));
      return show(changed);
    },
  });
  const remove = useMutation({
    meta: { inline: true },
    mutationFn: (photoId: string) => deletePhoto(id, photoId),
    onSuccess: (_nothing, photoId) => {
      toast.success(t('products.photoDeleted'));
      setDeleting(null);
      return show({ ...product, photos: photos.filter((photo) => photo.id !== photoId) });
    },
  });
  const send = (upload: typeof main) => (file: File) => {
    const problem = imageProblem(file);
    if (problem) toast.error(t(problem));
    else upload.mutate(file);
  };

  return (
    <>
      <Panel title={t('products.image')} detail={t('products.imageHint')}>
        <div className="flex flex-col items-start gap-3">
          <ProductImage
            path={product.imageUrl}
            alt={product.imageUrl ? product.name : t('common.noImage')}
            className="size-44 rounded-md border"
          />
          <FileButton
            label={
              main.isPending
                ? t('products.uploading')
                : t(product.imageUrl ? 'products.changeImage' : 'products.pickImage')
            }
            accept={IMAGE_ACCEPT}
            pending={main.isPending}
            onFile={send(main)}
          />
        </div>
      </Panel>
      <Panel title={t('products.photos')} detail={t('products.photosHint')}>
        {photos.length === 0 ? (
          <p className="mb-3 text-muted-foreground">{t('products.photosEmpty')}</p>
        ) : (
          <ul className="mb-4 grid grid-cols-3 gap-3">
            {photos.map((photo, index) => (
              <li key={photo.id} className="flex flex-col items-center gap-1">
                <ProductImage
                  path={photo.url}
                  alt={t('products.photoNumber', { number: index + 1 })}
                  className="aspect-square size-auto w-full rounded-md border"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={t('products.deletePhoto', { number: index + 1 })}
                  onClick={() => {
                    remove.reset();
                    setDeleting(photo.id);
                  }}
                >
                  <Trash2 aria-hidden />
                  {t('common.delete')}
                </Button>
              </li>
            ))}
          </ul>
        )}
        <FileButton
          label={add.isPending ? t('products.uploading') : t('products.addPhoto')}
          accept={IMAGE_ACCEPT}
          pending={add.isPending}
          disabled={photos.length >= MAX_PHOTOS}
          onFile={send(add)}
        />
      </Panel>
      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={t('products.deletePhotoTitle')}
        description={t('products.deletePhotoDetail')}
        confirmLabel={t('common.delete')}
        destructive
        pending={remove.isPending}
        error={remove.error ? errorText(t, remove.error) : undefined}
        onConfirm={() => deleting && remove.mutate(deleting)}
      />
    </>
  );
}
