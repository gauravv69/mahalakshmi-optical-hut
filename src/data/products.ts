export interface Product { id: number; slug: string; brand: string; model: string; category: string; gender: string; shape: string; material: string; price: number; mrp: number; color: string; rating: number; stock: number }
export const brands = ['Ray-Ban', 'Oakley', 'Vogue', 'Carrera', 'Polaroid', 'Fastrack', 'Titan', 'Tommy Hilfiger', 'Gucci', 'Prada', 'Calvin Klein', 'Armani Exchange']
export const categories = ['eyeglasses', 'sunglasses', 'computer-glasses', 'reading-glasses', 'kids', 'contact-lenses', 'accessories']
export const genders = ['Men', 'Women', 'Unisex']
export const shapes = ['Round', 'Square', 'Aviator', 'Cat-eye']
const materials = ['Acetate', 'Metal', 'TR90', 'Titanium']
const colors = ['#0B1739', '#171717', '#7a3e1d', '#8a8f9c', '#0047CC']
export const products: Product[] = Array.from({ length: 140 }, (_, i) => {
  const category = categories[i % 7], brand = brands[i % 12]
  const price = 990 + ((i * 737) % 120) * 100
  const code = `MOH-${1001 + i}`
  return { id: i + 1, slug: code.toLowerCase(), brand, model: code, category, gender: genders[i % 3], shape: shapes[(i >> 1) % 4],
    material: materials[(i >> 2) % 4], price, mrp: i % 3 ? price : Math.round(price * 1.25), color: colors[i % 5], rating: 3.8 + (i % 12) / 10, stock: i % 11 ? 8 : 0 }
})
// Replace with a real API call later.
export const fetchProducts = async () => products
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
