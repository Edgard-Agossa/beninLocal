import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../../api/endpoints'
import type { ProductQuery } from '../../api/types'

export const productKeys = {
  all: ['products'] as const,
  list: (query: ProductQuery) => ['products', 'list', query] as const,
  detail: (id: string) => ['products', 'detail', id] as const,
}

export const useProducts = (query: ProductQuery) =>
  useQuery({ queryKey: productKeys.list(query), queryFn: () => api.products.list(query), placeholderData: keepPreviousData })

export const useProduct = (id: string) =>
  useQuery({ queryKey: productKeys.detail(id), queryFn: () => api.products.get(id), enabled: id !== '' })
