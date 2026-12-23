import { ProductosProvider } from '@/components/productos-context'
import { getProductos } from '@/lib/get-productos'
import { CartProvider } from '@/components/cart-context'
import { CartDrawer } from '@/components/cart-drawer'
import { Catalog } from '@/components/catalog'
import { CustomOrder, Faq, HowItWorks, SiteFooter } from '@/components/info-sections'
import { SiteHeader } from '@/components/site-header'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const productos = await getProductos()
  return (
    <ProductosProvider productos={productos}>
    <CartProvider>
      <SiteHeader />
      <main>
        <Catalog />
        <HowItWorks />
        <CustomOrder />
        <Faq />
      </main>
      <SiteFooter />
      <CartDrawer />
    </CartProvider>
    </ProductosProvider>
  )
}
