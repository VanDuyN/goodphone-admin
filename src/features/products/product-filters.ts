import { PRODUCT_SORTS, type ProductFilters } from '@/api/types';
import { readBoolean, readInteger, readOption, readPage, readText } from '@/lib/use-url-filters';

const MAX_PRICE = 1_000_000_000;

export function parseProductFilters(params: URLSearchParams): ProductFilters {
  return {
    page: readPage(params),
    q: readText(params, 'q', 150),
    brand: readText(params, 'brand', 50),
    minPrice: readInteger(params, 'minPrice', 0, MAX_PRICE),
    maxPrice: readInteger(params, 'maxPrice', 0, MAX_PRICE),
    inStock: readBoolean(params, 'inStock'),
    onSale: readBoolean(params, 'onSale'),
    maxStock: readInteger(params, 'maxStock', 0, 100_000),
    isHidden: readBoolean(params, 'isHidden'),
    sort: readOption(params, 'sort', PRODUCT_SORTS),
  };
}
