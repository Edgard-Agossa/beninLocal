import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { api } from '../../api/endpoints'
import { formatXof } from '../../shared/format'
import { categoryInfo } from '../../shared/labels'
import { ErrorBox } from '../../shared/ui/ErrorBox'
import { Loading } from '../../shared/ui/Loading'
import { productKeys } from '../catalog/queries'

export function AdminProductsPage() {
  const queryClient = useQueryClient()
  const products = useQuery({
    queryKey: productKeys.list({ page: 1, pageSize: 100 }),
    queryFn: () => api.products.list({ page: 1, pageSize: 100 }),
  })
  const archive = useMutation({
    mutationFn: api.products.archive,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: productKeys.all }),
  })

  return (
    <>
      <div className="section-head">
        <h1>Produits</h1>
        <Link to="/admin/produits/nouveau" className="btn btn-primary">+ Nouveau produit</Link>
      </div>

      {products.isPending && <Loading />}
      {products.isError && <ErrorBox error={products.error} />}
      {archive.isError && <ErrorBox error={archive.error} />}
      {products.data && (
        <table className="table">
          <thead><tr><th>Produit</th><th>Catégorie</th><th>Dès</th><th>Stock</th><th /></tr></thead>
          <tbody>
            {products.data.items.map((p) => (
              <tr key={p.id}>
                <td><Link to={`/admin/produits/${p.id}`}>{p.name}</Link></td>
                <td>{categoryInfo(p.category).emoji} {categoryInfo(p.category).label}</td>
                <td>{formatXof(p.minPriceXof)}</td>
                <td>{p.inStock ? 'En stock' : <span className="text-danger">Épuisé</span>}</td>
                <td className="table-actions">
                  <Link to={`/admin/produits/${p.id}`} className="btn btn-ghost btn-sm">Modifier</Link>
                  <button type="button" className="btn btn-danger-ghost btn-sm" disabled={archive.isPending}
                    onClick={() => { if (confirm(`Archiver « ${p.name} » ? Il disparaîtra du catalogue.`)) archive.mutate(p.id) }}>
                    Archiver
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
