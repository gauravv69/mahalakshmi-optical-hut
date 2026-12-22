import { lazy, Suspense, useLayoutEffect, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import EyeIntro from './experiences/EyeIntro'
import Shop from './pages/Shop'
import { Book, Cart, Detail, NotFound, Wishlist } from './pages/Other'
import { Card } from './components/Product'
import { brands, categories, products, shapes } from './data/products'
import { useShop } from './store/shop'
const Hero3D = lazy(() => import('./experiences/Hero3D'))

function Home() {
  return <main>
    <section className="hero">
      <div><h1>Vision without limits.</h1><p>Discover eyewear that defines your individuality.</p>
        <Link className="btn" to="/shop">Explore collection</Link></div>
      <Suspense fallback={<p>Loading 3D view…</p>}><Hero3D /></Suspense>
    </section>
    <section className="wrap"><h2>Shop by category</h2>
      <div className="tiles">{categories.map(c => <Link key={c} to={`/${c}`}>{c.replace('-', ' ')}</Link>)}</div></section>
    <section className="wrap"><h2>Highly rated</h2>
      <div className="grid">{[...products].filter(p => p.category === 'sunglasses').sort((a, b) => b.rating - a.rating).slice(0, 4).map(p => <Card key={p.id} p={p} />)}</div></section>
    <section className="band"><h2>Find your frame shape</h2>
      <div className="tiles">{shapes.map(s => <Link key={s} to={`/shop?shape=${s}`}>{s}</Link>)}</div></section>
    <section className="wrap"><h2>Brands in the demo catalogue</h2>
      <div className="tiles">{brands.map(b => <Link key={b} to={`/shop?brand=${encodeURIComponent(b)}`}>{b}</Link>)}</div></section>
  </main>
}

export default function App() {
  const { pathname } = useLocation()
  const [intro, setIntro] = useState(() => !sessionStorage.getItem('moh-intro') && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const showing = intro && pathname === '/'
  const { cart, wish } = useShop()
  useLayoutEffect(() => { scrollTo(0, 0); ScrollTrigger.refresh() }, [pathname, showing])
  const done = () => { sessionStorage.setItem('moh-intro', '1'); setIntro(false) }
  if (showing) return <EyeIntro done={done} />
  return <>
    <header><Link to="/" className="logo"><b>MOH</b> Mahalakshmi Optical Hub</Link>
      <nav>{categories.map(c => <Link key={c} to={`/${c}`}>{c.replace('-', ' ')}</Link>)}
        <Link to="/shop">Search</Link><Link to="/wishlist">Wishlist ({wish.length})</Link>
        <Link to="/cart">Bag ({Object.values(cart).reduce((a, b) => a + b, 0)})</Link><Link to="/book-eye-test">Book eye test</Link></nav></header>
    <Routes>
      <Route path="/" element={<Home />} />
      {['shop', ...categories].map(c => <Route key={c} path={c} element={<Shop key={c} />} />)}
      <Route path="product/:slug" element={<Detail />} />
      <Route path="wishlist" element={<Wishlist />} />
      <Route path="cart" element={<Cart />} />
      <Route path="checkout" element={<Cart checkout />} />
      <Route path="book-eye-test" element={<Book />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    <footer><p>Mahalakshmi Optical Hub, Kolhapur. Demonstration site with sample data.</p>
      <Link to="/" onClick={() => { sessionStorage.removeItem('moh-intro'); setIntro(true) }}>Replay the opening</Link></footer>
  </>
}
