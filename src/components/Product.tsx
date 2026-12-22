import { Link } from 'react-router-dom'
import { Product, inr } from '../data/products'
import { useShop } from '../store/shop'

export function Art({ p }: { p: Product }) {
  const label = `${p.brand} ${p.model}`
  if (p.category === 'contact-lenses' || p.category === 'accessories')
    return <div className="art" role="img" aria-label={label}>{p.category === 'accessories' ? 'Accessory' : 'Contact lenses'}</div>
  const rx = p.shape === 'Round' ? 38 : p.shape === 'Square' ? 8 : 26
  return <svg className="art" viewBox="0 0 240 120" role="img" aria-label={label}>
    <g stroke={p.color} strokeWidth="6" fill={p.category === 'sunglasses' ? '#1b2c55' : '#dbe8ff88'}>
      <rect x="25" y="32" width="80" height="62" rx={rx} /><rect x="135" y="32" width="80" height="62" rx={rx} />
      <path d="M105 52q15-14 30 0M25 46L6 38M215 46l19-8" fill="none" />
    </g></svg>
}

export function Card({ p }: { p: Product }) {
  const { wish, toggle } = useShop()
  return <article className="card">
    <Link to={`/product/${p.slug}`}><Art p={p} /><h3>{p.brand}</h3><p>{p.model}, {p.shape}</p>
      <p><b>{inr(p.price)}</b> {p.mrp > p.price && <s>{inr(p.mrp)}</s>}</p></Link>
    <button className="link" onClick={() => toggle(p.id)}>{wish.includes(p.id) ? 'Saved to wishlist' : 'Save to wishlist'}</button>
  </article>
}
