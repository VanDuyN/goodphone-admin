import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, Plus, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { brandsQuery, productsQuery, updateProduct } from '@/api/products';
import { PRODUCT_SORTS, type ProductFilters, type ProductSummary } from '@/api/types';
import { FilterSelect } from '@/components/filter-select';
import { ListView } from '@/components/list-view';
import { NumberInput } from '@/components/number-input';
import { PageHeader } from '@/components/page-header';
import { ProductImage } from '@/components/product-image';
import { SearchInput } from '@/components/search-input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatMoney, formatNumber } from '@/lib/format';
import { LINKED_ROW, ROW_LINK, useListState } from '@/lib/list-link';
import { isNarrowed, useUrlFilters } from '@/lib/use-url-filters';
import { parseProductFilters } from './product-filters';

export function ProductsPage() {
  const { t } = useTranslation();
  const { filters, setFilters, clearFilters } = useUrlFilters(parseProductFilters);
  const query = useQuery(productsQuery(filters));
  const filtered = isNarrowed(filters);
  const add = (
    <Button asChild>
      <Link to="/products/new">
        <Plus aria-hidden />
        {t('products.add')}
      </Link>
    </Button>
  );

  return (
    <>
      <PageHeader title={t('products.title')} actions={add} />
      <Filters filters={filters} onChange={setFilters} />
      <ListView
        query={query}
        filtered={filtered}
        onClearFilters={clearFilters}
        onPage={(page) => setFilters({ page })}
        empty={{
          icon: Smartphone,
          title: t('products.empty'),
          detail: t('products.emptyDetail'),
          noMatch: t('products.noMatch'),
        }}
      >
        {(products) => <ProductsTable products={products} />}
      </ListView>
    </>
  );
}

const LOW_STOCK = 5;
type Patch = Partial<Record<keyof ProductFilters, string | number | boolean | undefined>>;

function Filters({
  filters,
  onChange,
}: {
  filters: ProductFilters;
  onChange: (patch: Patch) => void;
}) {
  const { t } = useTranslation();
  const brands = useQuery(brandsQuery()).data?.items ?? [];
  const known = brands.map(({ name }) => name);
  const { brand, inStock, maxStock } = filters;
  const names =
    !brand || brand === 'other' || known.some((name) => name.toLowerCase() === brand.toLowerCase())
      ? known
      : [brand, ...known];
  const stock =
    maxStock === 0 || inStock === false
      ? 'out'
      : maxStock !== undefined
        ? 'low'
        : inStock
          ? 'in'
          : undefined;

  return (
    <div className="flex flex-wrap items-end gap-3">
      <SearchInput
        className="w-full sm:w-72"
        value={filters.q ?? ''}
        onSearch={(q) => onChange({ q })}
        label={t('products.search')}
        maxLength={150}
      />
      <FilterSelect
        className="w-36"
        label={t('products.brand')}
        allLabel={t('common.all')}
        value={names.find((name) => name.toLowerCase() === brand?.toLowerCase()) ?? brand}
        onChange={(value) => onChange({ brand: value })}
        options={[
          ...names.map((name) => ({ value: name, label: name })),
          { value: 'other', label: t('products.otherBrands') },
        ]}
      />
      <FilterSelect
        className="w-44"
        label={t('products.stockFilter')}
        allLabel={t('common.all')}
        value={stock}
        onChange={(value) =>
          onChange({
            inStock: value === 'in' ? true : undefined,
            maxStock: value === 'out' ? 0 : value === 'low' ? LOW_STOCK : undefined,
          })
        }
        options={[
          { value: 'in', label: t('products.inStock') },
          { value: 'low', label: t('products.lowStock') },
          { value: 'out', label: t('products.outOfStock') },
        ]}
      />
      <FilterSelect
        className="w-32"
        label={t('products.visibility')}
        allLabel={t('common.all')}
        value={filters.isHidden === undefined ? undefined : filters.isHidden ? 'hidden' : 'visible'}
        onChange={(value) => onChange({ isHidden: value && value === 'hidden' })}
        options={[
          { value: 'visible', label: t('products.visible') },
          { value: 'hidden', label: t('products.hidden') },
        ]}
      />
      <FilterSelect
        className="w-32"
        label={t('products.onSale')}
        allLabel={t('common.all')}
        value={filters.onSale === undefined ? undefined : filters.onSale ? 'yes' : 'no'}
        onChange={(value) => onChange({ onSale: value && value === 'yes' })}
        options={[
          { value: 'yes', label: t('common.yes') },
          { value: 'no', label: t('common.no') },
        ]}
      />
      <PriceFilter
        id="min-price"
        label={t('products.minPrice')}
        value={filters.minPrice}
        onChange={(minPrice) => onChange({ minPrice })}
      />
      <PriceFilter
        id="max-price"
        label={t('products.maxPrice')}
        value={filters.maxPrice}
        onChange={(maxPrice) => onChange({ maxPrice })}
      />
      <FilterSelect
        className="w-44"
        label={t('common.sort')}
        value={filters.sort ?? 'newest'}
        onChange={(sort) => onChange({ sort: sort === 'newest' ? undefined : sort })}
        options={PRODUCT_SORTS.map((value) => ({ value, label: t(`products.sorts.${value}`) }))}
      />
    </div>
  );
}

/** Filters when the visitor is done with it, not at every digit: 1 is not what 12.000.000 means. */
function PriceFilter({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
}) {
  const [draft, setDraft] = useState<number | null>(value ?? null);
  const [given, setGiven] = useState(value);
  if (given !== value) {
    setGiven(value);
    setDraft(value ?? null);
  }
  const apply = () => {
    const next = draft === null ? undefined : Math.min(draft, 1_000_000_000);
    if (next !== value) onChange(next);
  };
  return (
    <div className="flex w-36 flex-col gap-1">
      <Label htmlFor={id} className="font-normal text-muted-foreground">
        {label}
      </Label>
      <NumberInput
        id={id}
        unit="₫"
        value={draft}
        onChange={setDraft}
        onBlur={apply}
        onKeyDown={(event) => event.key === 'Enter' && apply()}
      />
    </div>
  );
}

function ProductsTable({ products }: { products: ProductSummary[] }) {
  const { t } = useTranslation();
  const list = useListState();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('products.name')}</TableHead>
          <TableHead className="text-right">{t('products.price')}</TableHead>
          <TableHead className="text-right">{t('products.stock')}</TableHead>
          <TableHead className="hidden text-right lg:table-cell">{t('products.sold')}</TableHead>
          <TableHead className="hidden lg:table-cell">{t('products.rating')}</TableHead>
          <TableHead className="hidden sm:table-cell">{t('products.visibility')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id} className={LINKED_ROW}>
            <TableCell>
              <div className="flex min-w-44 items-center gap-3">
                <ProductImage path={product.imageUrl} />
                <div className="min-w-0">
                  <Link to={`/products/${product.id}`} state={list} className={ROW_LINK}>
                    {product.name}
                  </Link>
                  <div className="text-muted-foreground">{product.brand}</div>
                  {product.isHidden && <Badge className="sm:hidden">{t('products.hidden')}</Badge>}
                </div>
              </div>
            </TableCell>
            <TableCell className="text-right whitespace-nowrap">
              <div className="font-medium">{formatMoney(product.price)}</div>
              {product.originalPrice !== null && (
                <div className="text-muted-foreground">
                  <span className="sr-only">{t('products.originalPrice')}: </span>
                  <s>{formatMoney(product.originalPrice)}</s>
                </div>
              )}
            </TableCell>
            <TableCell className="text-right">
              {product.stock === 0 ? (
                <Badge tone="danger">{t('products.outOfStock')}</Badge>
              ) : product.stock <= LOW_STOCK ? (
                <Badge tone="warning">{formatNumber(product.stock)}</Badge>
              ) : (
                formatNumber(product.stock)
              )}
            </TableCell>
            <TableCell className="hidden text-right lg:table-cell">
              {formatNumber(product.sold)}
            </TableCell>
            <TableCell className="hidden whitespace-nowrap lg:table-cell">
              {product.ratingCount > 0
                ? t('products.ratingValue', {
                    rating: formatNumber(product.rating),
                    total: formatNumber(product.ratingCount),
                  })
                : t('products.noRating')}
            </TableCell>
            <TableCell className="hidden sm:table-cell">
              <VisibilityToggle product={product} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function VisibilityToggle({ product }: { product: ProductSummary }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { id, name, isHidden } = product;
  const toggle = useMutation({
    mutationFn: () => updateProduct(id, { isHidden: !isHidden }),
    onSuccess: (changed) => {
      toast.success(t(changed.isHidden ? 'products.nowHidden' : 'products.nowShown', { name }));
      queryClient.setQueryData(['products', 'detail', id], changed);
      void queryClient.invalidateQueries({ queryKey: ['stats'] });
      return queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
  const Icon = isHidden ? Eye : EyeOff;
  return (
    <div className="flex items-center justify-between gap-2">
      {isHidden ? (
        <Badge>{t('products.hidden')}</Badge>
      ) : (
        <Badge tone="success">{t('products.visible')}</Badge>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="relative z-10"
        aria-label={t(isHidden ? 'products.showNamed' : 'products.hideNamed', { name })}
        title={t(isHidden ? 'products.show' : 'products.hide')}
        pending={toggle.isPending}
        onClick={() => toggle.mutate()}
      >
        {!toggle.isPending && <Icon aria-hidden />}
      </Button>
    </div>
  );
}
