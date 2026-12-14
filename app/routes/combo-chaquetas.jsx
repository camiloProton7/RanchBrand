import {Form, Link, useActionData, useLoaderData, useNavigation} from 'react-router';
import {useEffect, useState} from 'react';
import styles from '~/styles/home-nuevo.css?url';
import {recordar} from '~/lib/cache';
import MenuLateral from '~/components/MenuLateral';
import Buscador from '~/components/Buscador';
import Carroza from '~/components/Carroza';
import Pie from '~/components/Pie';

export const links = () => [{rel: 'stylesheet', href: styles}];

const PACK = 190000;
const ENDPOINT = 'https://the-ranch-premium.vercel.app/api/combo-chaquetas';

const ORDEN_TALLA = ['S', 'M', 'L', 'XL', '2XL', '3XL'];

const QUERY = `#graphql
  query ChaquetasCombo {
    sahara: product(handle: "chaqueta-impermeable-sahara") {
      title
      handle
      featuredImage { url altText }
      variants(first: 20) {
        nodes { id title availableForSale price { amount currencyCode } }
      }
    }
    mojave: product(handle: "chaqueta-impermeable-mojave") {
      title
      handle
      featuredImage { url altText }
      variants(first: 20) {
        nodes { id title availableForSale price { amount currencyCode } }
      }
    }
    rubicon: product(handle: "chaqueta-impermeable-rubicon") {
      title
      handle
      featuredImage { url altText }
      variants(first: 20) {
        nodes { id title availableForSale price { amount currencyCode } }
      }
    }
  }
`;

async function cargarCombo({context}) {
  const opt = import.meta.env.DEV
    ? {cache: context.storefront.CacheNone()}
    : {cache: context.storefront.CacheShort()};
  const data = await context.storefront.query(QUERY, opt);

  const productos = ['sahara', 'mojave', 'rubicon']
    .map((k) => data?.[k])
    .filter(Boolean)
    .map((p) => {
      const variantes = (p.variants?.nodes || [])
        .map((v) => ({
          vid: v.id.split('/').pop(),
          titulo: v.title,
          ok: !!v.availableForSale,
          precio: Number(v.price.amount),
        }))
        .sort(
          (a, b) =>
            ORDEN_TALLA.indexOf(a.titulo) - ORDEN_TALLA.indexOf(b.titulo)
        );

      return {
        handle: p.handle,
        title: p.title,
        corto: p.title.replace(/^Chaqueta\s+impermeable\s+/i, ''),
        img: p.featuredImage?.url
          ? `${p.featuredImage.url}${p.featuredImage.url.includes('?') ? '&' : '?'}width=760`
          : '',
        alt: p.featuredImage?.altText || p.title,
        precio: variantes[0]?.precio ?? 0,
        variantes,
      };
    });

  return {productos};
}

export async function loader({context}) {
  return recordar('combo-chaquetas', 2, () => cargarCombo({context}));
}

export async function action({request}) {
  const form = await request.formData();
  const vids = [form.get('v0'), form.get('v1')].map(String).filter(Boolean);
  if (vids.length !== 2) return {error: 'Faltan las dos chaquetas.'};
  try {
    const r = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({vids}),
    });
    const j = await r.json();
    if (!r.ok || !j.checkoutUrl) return {error: j.error || 'No pudimos armar el combo.'};
    return {checkoutUrl: j.checkoutUrl, suma: j.suma};
  } catch {
    return {error: 'El servidor del combo no respondió.'};
  }
}

function money(n) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(n);
}

const DESC_COMBO =
  'Dos chaquetas impermeables The Ranch: Sahara, Mojave o Rubicon, en la talla que quieras, por $190.000 las dos. Puedes repetir el mismo modelo.';

export const meta = () => [
  {title: 'Dos chaquetas por $190.000 · The Ranch'},
  {name: 'description', content: DESC_COMBO},
  {tagName: 'link', rel: 'canonical', href: 'https://ranch.com.co/combo-chaquetas'},
  {property: 'og:type', content: 'website'},
  {property: 'og:site_name', content: 'The Ranch'},
  {property: 'og:locale', content: 'es_CO'},
  {property: 'og:title', content: 'Dos chaquetas por $190.000 · The Ranch'},
  {property: 'og:description', content: DESC_COMBO},
  {property: 'og:url', content: 'https://ranch.com.co/combo-chaquetas'},
  {name: 'twitter:card', content: 'summary_large_image'},
];

export default function ComboChaquetas() {
  const {productos} = useLoaderData();
  const data = useActionData();
  const nav = useNavigation();
  const [slots, setSlots] = useState([
    {handle: null, vid: null},
    {handle: null, vid: null},
  ]);

  useEffect(() => {
    if (data?.checkoutUrl) window.location.href = data.checkoutUrl;
  }, [data]);

  const buscar = (handle) => productos.find((p) => p.handle === handle) || null;
  const modelo = (i) => buscar(slots[i].handle);

  const tocar = (handle) =>
    setSlots((prev) => {
      const vacio = prev.findIndex((x) => !x.handle);
      if (vacio >= 0)
        return prev.map((x, k) => (k === vacio ? {handle, vid: null} : x));
      return [{handle, vid: null}, {...prev[0]}];
    });

  const quitar = (i) =>
    setSlots((prev) => prev.map((x, k) => (k === i ? {handle: null, vid: null} : x)));

  const elegirTalla = (i, vid) =>
    setSlots((prev) => prev.map((x, k) => (k === i ? {...x, vid} : x)));

  const puestos = slots.filter((x) => x.handle).length;
  const listos = slots.every((x) => x.vid);

  const suma = slots.reduce((acc, s) => {
    const p = buscar(s.handle);
    const v = p?.variantes.find((x) => x.vid === s.vid);
    return acc + (v?.precio ?? 0);
  }, 0);

  const ahorro = Math.max(0, suma - PACK);

  return (
    <main className="hc cbc chc">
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

      <section className="chc-hero">
        <span className="chc-kicker">Super combo</span>
        <h1>
          Dos chaquetas
          <br />
          por <em>$190.000</em>
        </h1>
        <p>Elige dos entre Sahara, Mojave y Rubicon. Puedes repetir el mismo modelo.</p>
      </section>

      <section className="chc-paso" aria-label="Elige tus dos chaquetas">
        <div className="chc-paso-rot">
          <b>1</b>
          <span>Elige tus dos chaquetas</span>
          <i>{puestos} de 2</i>
        </div>

        <div className="chc-grid">
          {productos.map((p) => {
            const veces = slots.filter((x) => x.handle === p.handle).length;
            return (
              <button
                key={p.handle}
                type="button"
                className={'chc-card' + (veces ? ' is-on' : '')}
                onClick={() => tocar(p.handle)}
                aria-pressed={veces > 0}
                aria-label={`${p.corto}, ${money(p.precio)}`}
              >
                <span className="chc-card-img">
                  {p.img && <img src={p.img} alt={p.alt} loading="lazy" decoding="async" />}
                  {veces > 0 && (
                    <span className="chc-sellos">
                      {slots.map((s, i) =>
                        s.handle === p.handle ? <b key={i}>{i + 1}</b> : null
                      )}
                    </span>
                  )}
                </span>
                <span className="chc-card-nom">{p.corto}</span>
                <span className="chc-card-precio">{money(p.precio)}</span>
              </button>
            );
          })}
        </div>
      </section>

      {puestos > 0 && (
        <section className="chc-paso" aria-label="Tallas">
          <div className="chc-paso-rot">
            <b>2</b>
            <span>Elige las tallas</span>
          </div>

          <div className="chc-resumen">
            {[0, 1].map((i) => {
              const m = modelo(i);
              if (!m) return null;
              return (
                <div key={i} className="chc-linea">
                  <span className="chc-linea-num">{i + 1}</span>
                  <span className="chc-linea-img">
                    {m.img && <img src={m.img} alt="" loading="lazy" decoding="async" />}
                  </span>
                  <div className="chc-linea-cuerpo">
                    <div className="chc-linea-top">
                      <span className="chc-linea-nom">{m.corto}</span>
                      <button type="button" className="chc-quitar" onClick={() => quitar(i)}>
                        Quitar
                      </button>
                    </div>
                    <div className="chc-chips">
                      {m.variantes.map((v) => {
                        const activa = slots[i].vid === v.vid;
                        return (
                          <button
                            key={v.vid}
                            type="button"
                            className={'chc-chip' + (activa ? ' is-on' : '')}
                            disabled={!v.ok}
                            onClick={() => elegirTalla(i, v.vid)}
                            aria-pressed={activa}
                          >
                            {v.titulo}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {data?.error && <p className="cbc-error">{data.error}</p>}

      <div className="hc-barra-pago cbc-barra">
        <div>
          <span>{listos ? 'Las dos' : puestos === 2 && !listos ? 'Falta la talla' : 'Elige las dos'}</span>
          <strong>{money(PACK)}</strong>
          {puestos === 2 && listos && ahorro > 0 && (
            <em className="chc-ahorro-bar">Ahorras {money(ahorro)}</em>
          )}
        </div>
        <Form method="post" className="cbc-form">
          <input type="hidden" name="v0" value={slots[0].vid || ''} />
          <input type="hidden" name="v1" value={slots[1].vid || ''} />
          <button
            type="submit"
            className="hc-pagar"
            disabled={!listos || nav.state === 'submitting'}
          >
            {nav.state === 'submitting'
              ? 'Armando…'
              : listos
                ? 'Llevar el combo'
                : 'Elige las dos'}
          </button>
        </Form>
      </div>

      <Pie />
    </main>
  );
}
