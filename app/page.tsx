import { cookies } from 'next/headers'
import { SalesPage } from '@/app/components/pagina-venta/SalesPage'
import { DEFAULT_LOCALE, isLocale } from '@/app/lib/content-shared'

// Tu página de venta. El idioma es el que elige quien visita (español, inglés o portugués); sin elegir, español.
export default async function Home() {
  const pedido = (await cookies()).get('locale')?.value
  return <SalesPage locale={isLocale(pedido) ? pedido : DEFAULT_LOCALE} />
}
