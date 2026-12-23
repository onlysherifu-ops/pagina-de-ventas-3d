import { MessageCircle, Package, Printer, ShoppingBag } from 'lucide-react'
import { QuoteForm } from './quote-form'

const PASOS = [
  { icon: ShoppingBag, titulo: 'Arma tu carrito', texto: 'Elige tus productos y cantidades en el catálogo.' },
  { icon: Package, titulo: 'Envía tus datos', texto: 'Completa tu dirección y método de envío. No pagas nada aún.' },
  { icon: MessageCircle, titulo: 'Te escribimos', texto: 'Por WhatsApp te confirmamos total, envío y datos de transferencia.' },
  { icon: Printer, titulo: 'Imprimimos y enviamos', texto: 'Al confirmar el pago imprimimos tu pedido y lo despachamos.' },
]

export function HowItWorks() {
  return (
    <section id="como-funciona" className="scroll-mt-20 border-y-4 border-primary bg-accent">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-serif text-4xl text-accent-foreground">Cómo comprar</h2>
        <ol className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PASOS.map(({ icon: Icon, titulo, texto }, i) => (
            <li key={titulo} className="flex flex-col gap-3 rounded-2xl border-[3px] border-primary bg-card p-5">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-serif text-3xl text-primary/25" aria-hidden="true">
                  {i + 1}
                </span>
              </div>
              <h3 className="font-serif text-xl">{titulo}</h3>
              <p className="leading-relaxed text-muted-foreground">{texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function CustomOrder() {
  return (
    <section id="personalizado" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
      <div className="flex flex-col gap-6 rounded-3xl bg-primary p-5 text-primary-foreground md:p-10">
        <div className="flex flex-col gap-3">
          <h2 className="text-balance font-serif text-3xl md:text-4xl">¿Tienes una idea que no está en el catálogo?</h2>
          <p className="max-w-2xl leading-relaxed text-primary-foreground/85">
            Imprimimos piezas a medida: repuestos, regalos con nombre, figuras, maquetas y más. Cuéntanos qué
            necesitas y te cotizamos sin compromiso.
          </p>
        </div>
        <QuoteForm />
      </div>
    </section>
  )
}

const PREGUNTAS = [
  {
    q: '¿Cómo pago?',
    a: 'Después de enviar el pedido te escribimos por WhatsApp con el total y los datos para transferencia bancaria.',
  },
  {
    q: '¿Cuánto demora?',
    a: 'Los productos del catálogo se imprimen y despachan entre 2 y 5 días hábiles tras confirmar el pago. Los pedidos a medida dependen del tamaño.',
  },
  {
    q: '¿Hacen envíos a todo Chile?',
    a: 'Sí, por Starken, Blue Express o Chilexpress. El costo depende de tu comuna y lo pagas tú. También puedes retirar en persona.',
  },
  {
    q: '¿Puedo elegir colores?',
    a: 'Sí. Escribe los colores que prefieres en el comentario del pedido y te confirmamos según el stock de filamento.',
  },
  {
    q: '¿De qué material son?',
    a: 'Usamos principalmente PLA, un plástico biodegradable a base de almidón de maíz. Para piezas resistentes usamos PETG.',
  },
]

export function Faq() {
  return (
    <section id="preguntas" className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-20">
      <h2 className="font-serif text-4xl">Preguntas frecuentes</h2>
      <div className="mt-8 flex flex-col gap-3">
        {PREGUNTAS.map(({ q, a }) => (
          <details key={q} className="group rounded-xl border-[3px] border-primary bg-card">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-bold">
              {q}
              <span className="font-serif text-xl transition-transform group-open:rotate-45" aria-hidden="true">
                +
              </span>
            </summary>
            <p className="px-4 pb-4 leading-relaxed text-muted-foreground">{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t-4 border-accent bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-center md:flex-row md:justify-between md:text-left">
        <p className="font-serif text-xl">ILYON3D</p>
        <p className="text-primary-foreground/80">
          Contacto:{' '}
          <a href="mailto:ilyon3d@gmail.com" className="font-bold underline underline-offset-4">
            ilyon3d@gmail.com
          </a>
        </p>
      </div>
    </footer>
  )
}
