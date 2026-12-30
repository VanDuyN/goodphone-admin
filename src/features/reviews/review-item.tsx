import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { deleteReply, deleteReview, replyToReview } from '@/api/reviews';
import type { Review } from '@/api/types';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { errorText } from '@/components/error-text';
import { Field } from '@/components/field';
import { ProductImage } from '@/components/product-image';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';

export function ReviewItem({ review }: { review: Review }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [writing, setWriting] = useState(false);
  const [asking, setAsking] = useState<'reply' | 'review' | null>(null);
  const { product, reply } = review;

  const removal = useMutation({
    meta: { inline: true },
    mutationFn: (what: 'reply' | 'review') =>
      what === 'reply' ? deleteReply(review.id) : deleteReview(review.id),
    onSuccess: (_nothing, what) => {
      toast.success(t(what === 'reply' ? 'reviews.replyDeleted' : 'reviews.deleted'));
      setAsking(null);
      void queryClient.invalidateQueries({ queryKey: ['reviews'] });
      // The rating of the product is worked out again.
      if (what === 'review') void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
  const ask = (what: 'reply' | 'review') => {
    removal.reset();
    setAsking(what);
  };

  return (
    <li className="flex gap-4 px-5 py-4">
      <ProductImage path={product.imageUrl} />
      <article className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <div className="min-w-0">
            <Link to={`/products/${product.id}`} className="font-medium hover:underline">
              {product.name}
            </Link>
            <div className="flex flex-wrap items-center gap-x-3 text-muted-foreground">
              <Stars rating={review.rating} />
              <span>
                {t('reviews.by', {
                  name: review.authorName,
                  time: formatDateTime(review.updatedAt),
                })}
              </span>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => ask('review')}>
            {t('reviews.deleteReview')}
          </Button>
        </div>
        {review.comment ? (
          <p className="max-w-prose break-words whitespace-pre-line">{review.comment}</p>
        ) : (
          <p className="text-muted-foreground">{t('reviews.noComment')}</p>
        )}
        {writing ? (
          <ReplyForm review={review} onClose={() => setWriting(false)} />
        ) : reply ? (
          <div className="max-w-prose rounded-md bg-muted px-4 py-3">
            <p className="text-muted-foreground">
              {t('reviews.by', { name: t('reviews.shopReply'), time: formatDateTime(reply.at) })}
            </p>
            <p className="break-words whitespace-pre-line">{reply.text}</p>
            <div className="mt-2 flex flex-wrap gap-4">
              <Button variant="link" size="inline" onClick={() => setWriting(true)}>
                {t('reviews.editReply')}
              </Button>
              <Button variant="link" size="inline" onClick={() => ask('reply')}>
                {t('reviews.deleteReply')}
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <Button variant="outline" size="sm" onClick={() => setWriting(true)}>
              {t('reviews.reply')}
            </Button>
          </div>
        )}
      </article>
      {asking && (
        <ConfirmDialog
          open
          onClose={() => setAsking(null)}
          title={
            asking === 'reply'
              ? t('reviews.deleteReplyTitle')
              : t('reviews.deleteTitle', { name: review.authorName })
          }
          description={t(asking === 'reply' ? 'reviews.deleteReplyDetail' : 'reviews.deleteDetail')}
          confirmLabel={t(asking === 'reply' ? 'reviews.deleteReply' : 'reviews.deleteReview')}
          destructive
          pending={removal.isPending}
          error={removal.error ? errorText(t, removal.error) : undefined}
          onConfirm={() => removal.mutate(asking)}
        />
      )}
    </li>
  );
}

function ReplyForm({ review, onClose }: { review: Review; onClose: () => void }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [text, setText] = useState(review.reply?.text ?? '');
  const [tried, setTried] = useState(false);
  const trimmed = text.trim();
  const valid = trimmed.length >= 1 && trimmed.length <= 500;
  const send = useMutation({
    meta: { inline: true },
    mutationFn: () => replyToReview(review.id, trimmed),
    onSuccess: async () => {
      toast.success(t('reviews.replySaved'));
      await queryClient.invalidateQueries({ queryKey: ['reviews'] });
      onClose();
    },
  });

  return (
    <form
      noValidate
      className="flex max-w-prose flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (valid) send.mutate();
      }}
    >
      <Field
        label={t('reviews.replyLabel')}
        hint={`${t('reviews.replyHint')} ${trimmed.length}/500`}
        error={
          tried && !valid
            ? t('reviews.replyInvalid')
            : send.error
              ? errorText(t, send.error)
              : undefined
        }
      >
        <Textarea autoFocus value={text} onChange={(event) => setText(event.target.value)} />
      </Field>
      <div className="flex gap-2">
        <Button type="submit" size="sm" pending={send.isPending}>
          {t('reviews.send')}
        </Button>
        <Button variant="ghost" size="sm" disabled={send.isPending} onClick={onClose}>
          {t('common.cancel')}
        </Button>
      </div>
    </form>
  );
}

function Stars({ rating }: { rating: number }) {
  const { t } = useTranslation();
  return (
    <span role="img" aria-label={t('reviews.stars', { rating })} className="flex">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden
          className={cn(
            'size-4',
            star <= rating ? 'fill-foreground text-foreground' : 'opacity-50',
          )}
        />
      ))}
    </span>
  );
}
