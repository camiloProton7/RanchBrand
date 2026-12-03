import {Link, useLoaderData} from 'react-router';
import styles from '~/styles/home-nuevo.css?url';
import MenuLateral from '~/components/MenuLateral';
import Buscador from '~/components/Buscador';
import Carroza from '~/components/Carroza';
import Pie from '~/components/Pie';

export const links = () => [{rel: 'stylesheet', href: styles}];

const DOMINIO = '1caf84-4.myshopify.com';

const BONOS = `#graphql
  query Bonos {
    b25: product(handle: "bono-de-regalo-25000") { title handle featuredImage { url altText }
      variants(first: 1) { nodes { id price { amount currencyCode } } } }
    b50: product(handle: "bono-de-regalo-50000") { title handle featuredImage { url altText }
      variants(first: 1) { nodes { id price { amount currencyCode } } } }
    b100: product(handle: "bono-de-regalo-100000") { title handle featuredImage { url altText }
      variants(first: 1) { nodes { id price { amount currencyCode } } } }
    b200: product(handle: "bono-de-regalo-200000") { title handle featuredImage { url altText }
      variants(first: 1) { nodes { id price { amount currencyCode } } } }
  }
`;

const money = (n) =>
  new Intl.NumberFormat('es-CO', {style: 'currency', currency: 'COP', maximumFractionDigits: 0}).format(Number(n));

export async function loader({context}) {
  const d = await context.storefront.query(BONOS);
  const lista = ['b25', 'b50', 'b100', 'b200']
    .map((k) => d?.[k])
    .filter(Boolean)
    .map((p) => {
      const v = p.variants?.nodes?.[0];
      return {
        titulo: p.title,
        monto: money(v?.price?.amount || 0),
        valor: Number(v?.price?.amount || 0),
        foto: p.featuredImage?.url || '',
        pagar: `https://${DOMINIO}/cart/${(v?.id || '').split('/').pop()}:1`,
      };
    })
    .sort((a, b) => a.valor - b.valor);
  return {lista};
}

export const meta = () => [
  {title: 'Bonos de regalo · The Ranch'},
  {
    name: 'description',
    content:
      'Bono de regalo The Ranch: nominativo, por $25.000, $50.000, $100.000 o $200.000. Llega por correo y sirve en todo el catálogo.',
  },
];

export default function Bonos() {
  const {lista} = useLoaderData();

  return (
    <main className="hc bo">
      <header className="hc-bar is-solido">
        <MenuLateral tono="tinta" />
        <Link to="/" prefetch="intent" className="hc-logo" aria-label="The Ranch, ir al inicio">
          <img src="/logo-tinta.png" alt="The Ranch" width="78" />
        </Link>
        <span className="hc-bolsa">
          <Buscador tono="oscuro" />
          <Carroza />
        </span>
      </header>

      <section className="bo-intro">
        <span className="bo-sobre">Bono de regalo</span>
        <h1>
          El regalo que
          <br />
          no se equivoca.
        </h1>
        <p>
          Eliges el monto y le llega por correo el mismo día. Lo usa en toda la tienda,
          en un solo pedido o en varios, hasta agotar el saldo.
        </p>
      </section>

      <section className="bo-grid" aria-label="Montos del bono">
        {lista.map((b) => (
          <article className="bo-card" key={b.titulo}>
            {b.foto && <img src={`${b.foto}&width=600`} alt={b.titulo} loading="lazy" decoding="async" />}
            <div className="bo-cuerpo">
              <span className="bo-monto">{b.monto}</span>
              <span className="bo-nota">Vigencia de un año</span>
              <a className="bo-btn" href={b.pagar} rel="nofollow">
                Comprar
              </a>
            </div>
          </article>
        ))}
      </section>

      <section className="bo-pasos" aria-label="Cómo funciona">
        <h2>Cómo funciona</h2>
        <ol>
          <li>
            <b>Eliges el monto.</b> Cuatro opciones, de $25.000 a $200.000.
          </li>
          <li>
            <b>Pones el correo de quien lo recibe.</b> El bono queda a su nombre.
          </li>
          <li>
            <b>Le llega el código.</b> Lo usa en el checkout como medio de pago.
          </li>
        </ol>
      </section>

      <section className="bo-legal" aria-label="Condiciones">
        <h2>Condiciones</h2>
        <ul>
          <li>Emisor: The Ranch. Categoría: nominativo.</li>
          <li>Vigencia: un (1) año desde la fecha de expedición.</li>
          <li>Al vencimiento, el saldo no redimido no se devuelve en dinero ni se reactiva.</li>
          <li>Aplica a todo el catálogo, sin exclusiones por línea o colección.</li>
          <li>No sirve para comprar otros bonos de regalo. No es redimible en efectivo ni recargable.</li>
        </ul>
      </section>

      <Pie />
    </main>
  );
}
