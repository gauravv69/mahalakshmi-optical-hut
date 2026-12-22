import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { Product, fetchProducts, brands, categories, genders, shapes } from '../data/products'
import { Card } from '../components/Product'

export default function Shop() {
  const path = useLocation().pathname.slice(1)
  const [q, setQ] = useSearchParams()
  const [all, setAll] = useState<Product[]>([])
  useEffect(() => { fetchProducts().then(setAll) }, [])
  const get = (k: string) => q.get(k) ?? ''
  const set = (k: string, val: string) => { const n = new URLSearchParams(q); if (val) n.set(k, val); else n.delete(k); if (k !== 'page') n.delete('page'); setQ(n) }
  const cat = categories.includes(path) ? path : get('category')
  const list = all.filter(p => (!cat || p.category === cat) && (!get('brand') || p.brand === get('brand')) &&
    (!get('gender') || p.gender === get('gender')) && (!get('shape') || p.shape === get('shape')) &&
    (!get('max') || p.price <= +get('max')) && (!get('stock') || p.stock > 0) &&
    `${p.brand} ${p.model} ${p.category} ${p.shape}`.toLowerCase().includes(get('q').toLowerCase()))
  if (get('sort')) list.sort((a, b) => get('sort') === 'low' ? a.price - b.price : get('sort') === 'high' ? b.price - a.price : b.rating - a.rating)
  const pages = Math.max(1, Math.ceil(list.length / 12)), page = Math.min(pages, +get('page') || 1)
  const pick = (k: string, label: string, opts: string[][]) =>
    <select aria-label={label} value={get(k)} onChange={e => set(k, e.target.value)}>
      <option value="">{label}</option>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
  const same = (a: string[]) => a.map(x => [x, x.replace('-', ' ')])
  return <main className="wrap">
    <h2>{cat ? cat.replace('-', ' ') : 'All eyewear'}</h2>
    <div className="filters">
      <input aria-label="Search" placeholder="Search products" value={get('q')} onChange={e => set('q', e.target.value)} />
      {!categories.includes(path) && pick('category', 'Category', same(categories))}
      {pick('brand', 'Brand', same(brands))}{pick('gender', 'Gender', same(genders))}{pick('shape', 'Shape', same(shapes))}
      {pick('max', 'Price', [['3000', 'Up to ₹3,000'], ['6000', 'Up to ₹6,000'], ['10000', 'Up to ₹10,000']])}
      {pick('stock', 'Availability', [['1', 'In stock']])}
      {pick('sort', 'Sort by', [['low', 'Price, low to high'], ['high', 'Price, high to low'], ['rating', 'Rating']])}
      <button className="link" onClick={() => setQ({})}>Clear filters</button>
    </div>
    <p>{list.length} products (demonstration catalogue)</p>
    <div className="grid">{list.slice((page - 1) * 12, page * 12).map(p => <Card key={p.id} p={p} />)}</div>
    {!list.length && <p>No matches. Clear a filter to see more.</p>}
    <p><button disabled={page < 2} onClick={() => set('page', String(page - 1))}>Previous</button> Page {page} of {pages} <button disabled={page >= pages} onClick={() => set('page', String(page + 1))}>Next</button></p>
  </main>
}
