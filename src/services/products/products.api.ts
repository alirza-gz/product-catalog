import { apiRequest } from "@/services/http";
import type {
  Category,
  Product,
  ProductListQuery,
  ProductListResponse,
} from "./products.types";

interface ListRequestTarget {
  path: string;
  params: URLSearchParams;
}

function buildListTarget(query: ProductListQuery): ListRequestTarget {
  const params = new URLSearchParams();
  params.set("limit", String(query.limit));
  params.set("skip", String((query.page - 1) * query.limit));
  if (query.sortBy && query.order) {
    params.set("sortBy", query.sortBy);
    params.set("order", query.order);
  }

  if (query.search) {
    params.set("q", query.search);
    return { path: "/products/search", params };
  }

  if (query.category) {
    const path = `/products/category/${encodeURIComponent(query.category)}`;
    return { path, params };
  }

  return { path: "/products", params };
}

export async function getProducts(
  query: ProductListQuery,
): Promise<ProductListResponse> {
  const { path, params } = buildListTarget(query);
  return apiRequest<ProductListResponse>(`${path}?${params.toString()}`);
}

export async function getProductById(id: number): Promise<Product> {
  return apiRequest<Product>(`/products/${id}`);
}

export async function getCategories(): Promise<Category[]> {
  return apiRequest<Category[]>("/products/categories");
}
