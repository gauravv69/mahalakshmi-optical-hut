import { FormEvent, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { products, inr } from '../data/products'
import { Art, Card } from '../components/Product'
import { useShop } from '../store/shop'

export const NotFound = () => <main className="wrap"><h2>Page not found</h2><Link to="/shop">Browse eyewear</Link></main>

export function Detail() {
  const p = products.find(x => x.slug === useParams().slug)
  const { cart, wish, setQty, toggle } = useShop()
  const go = useNavigate()
  if (!p) return <NotFound />
  const add = () => setQty(p.id, (cart[p.id] ?? 0) + 1)
  return <main className="wrap">
    <div className="split"><Art p={p} />
      <div><h2>{p.brand} {p.model}</h2><p><b>{inr(p.price)}</b></p>
        <p>{p.material} frame, {p.shape.toLowerCase()} shape, for {p.gender.toLowerCase()}. Demo rating {p.rating.toFixed(1)} of 5.</p>
        <p>{p.stock ? 'In stock' : 'Out of stock'}</p>
        <button className="btn" disabled={!p.stock} onClick={add}>{cart[p.id] ? `In bag (${cart[p.id]}), add another` : 'Add to bag'}</button>{' '}
        <button disabled={!p.stock} onClick={() => { if (!cart[p.id]) add(); go('/checkout') }}>Buy now</button>{' '}
        <button onClick={() => toggle(p.id)}>{wish.includes(p.id) ? 'Saved' : 'Save to wishlist'}</button></div></div>
    <h2>Similar products</h2>
    <div className="grid">{products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4).map(x => <Card key={x.id} p={x} />)}</div>
  </main>
}

export function Wishlist() {
  const wish = useShop(s => s.wish)
  return <main className="wrap"><h2>Wishlist</h2>
    {!wish.length && <p>Nothing saved yet. <Link to="/shop">Browse eyewear</Link></p>}
    <div className="grid">{products.filter(p => wish.includes(p.id)).map(p => <Card key={p.id} p={p} />)}</div></main>
}

export function Cart({ checkout }: { checkout?: boolean }) {
  const { cart, setQty, clear } = useShop()
  const [code, setCode] = useState(''), [order, setOrder] = useState(''), [fail, setFail] = useState(false)
  const items = products.filter(p => cart[p.id])
  const sub = items.reduce((t, p) => t + p.price * cart[p.id], 0)
  const off = code.trim().toUpperCase() === 'MOH10' ? Math.round(sub * 0.1) : 0
  const ship = sub && sub < 2000 ? 99 : 0
  if (order) return <main className="wrap"><h2>Order confirmed</h2><p>Demo order {order}. No payment was taken.</p></main>
  const pay = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (new FormData(e.currentTarget).get('outcome') === 'fail') return setFail(true)
    setOrder('MOH-' + Date.now().toString().slice(-6)); clear()
  }
  return <main className="wrap"><h2>{checkout ? 'Checkout' : 'Shopping bag'}</h2>
    {!items.length ? <p>Your bag is empty. <Link to="/shop">Browse eyewear</Link></p> : <>
      {items.map(p => <div className="row" key={p.id}><Link to={`/product/${p.slug}`}>{p.brand} {p.model}</Link>
        <span><button aria-label="Decrease" onClick={() => setQty(p.id, cart[p.id] - 1)}>−</button> {cart[p.id]} <button aria-label="Increase" onClick={() => setQty(p.id, cart[p.id] + 1)}>+</button></span>
        <b>{inr(p.price * cart[p.id])}</b></div>)}
      <input aria-label="Coupon" placeholder="Coupon (try MOH10)" value={code} onChange={e => setCode(e.target.value)} />
      <p>Subtotal {inr(sub)}. Discount {inr(off)}. Delivery {inr(ship)}.</p><h3>Total {inr(sub - off + ship)}</h3>
      {!checkout ? <Link className="btn" to="/checkout">Check out</Link> :
        <form onSubmit={pay}>
          <input required placeholder="Full name" /><input required placeholder="Mobile number" pattern="[6-9][0-9]{9}" />
          <input required placeholder="Delivery address" /><input required placeholder="PIN code" pattern="[1-9][0-9]{5}" />
          <select aria-label="Payment method"><option>UPI</option><option>Card</option><option>Net banking</option><option>Cash on delivery</option></select>
          <select name="outcome" aria-label="Demo result"><option value="ok">Simulate success</option><option value="fail">Simulate failure</option></select>
          {fail && <p role="alert">Payment failed in this simulation. Choose success and try again.</p>}
          <button className="btn">Place demo order</button></form>}
    </>}
  </main>
}

export function Book() {
  const [ok, setOk] = useState('')
  return <main className="wrap"><h2>Book an eye test</h2>
    {ok ? <p>Demo booking noted for {ok}. Nothing was sent to the store.</p> :
      <form onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); setOk(`${f.get('d')} at ${f.get('t')}`) }}>
        <input required placeholder="Full name" />
        <select aria-label="Visit type"><option>At the Kolhapur store</option><option>At home</option></select>
        <input required name="d" type="date" min={new Date().toISOString().slice(0, 10)} aria-label="Date" />
        <select name="t" aria-label="Time"><option>11:00</option><option>14:00</option><option>17:00</option></select>
        <button className="btn">Book test</button></form>}
  </main>
}
