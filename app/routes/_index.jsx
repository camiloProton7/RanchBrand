import {useEffect, useRef, useState} from 'react';
import {Link, useLoaderData} from 'react-router';
import styles from '~/styles/home-nuevo.css?url';
import {getCartCount} from '~/lib/cart';
import {recordar} from '~/lib/cache';
import HeroBurn from '~/components/HeroBurn';
import Carroza from '~/components/Carroza';
import Buscador from '~/components/Buscador';
import MenuLateral from '~/components/MenuLateral';
import {useHeaderScroll} from '~/lib/useHeaderScroll';
import Lienzo from '~/components/Lienzo';
import Combo from '~/components/Combo';
import Destacada from '~/components/Destacada';
import Categorias from '~/components/Categorias';
import Sellos from '~/components/Sellos';
import Resenas from '~/components/Resenas';
import Pie from '~/components/Pie';
import {Rail, Tarjeta} from '~/components/Tarjeta';

export const links = () => [{rel: 'stylesheet', href: styles}];

// Portadas de las colecciones del home, todas 1:1.
// La foto de cada colección es la prenda que la representa: Windsor para
// hombre, Campo Over Size para mujer, Outdoor UPF 50 para camisas, Tacoma
// para botas.
const CATS = [
  {nombre: 'Chaquetas Hombre', handle: 'chaquetas-hombre', img: '/cats/chaquetas-hombre.webp'},
  {nombre: 'Chaquetas Mujer', handle: 'chaquetas-mujer', img: '/cats/chaquetas-mujer.webp'},
  {nombre: 'Camisas', handle: 'camisetas', img: '/cats/camisas-upf.webp'},
  {nombre: 'Botas', handle: 'botas-1', img: '/cats/botas-tacoma.webp'},
  {nombre: 'Gorras', handle: 'gorras', img: '/cats/gorras-1x1.webp'},
  {nombre: 'Sacos bordados', handle: 'bordados', img: '/cats/sacos.webp'},
  {nombre: 'Accesorios', handle: 'accesorios', img: '/cats/accesorios.webp'},
];


const ADMIN_PEDIDOS = `
  query PedidosMes($cursor: String, $desde: String!) {
    orders(first: 250, after: $cursor, query: $desde, sortKey: CREATED_AT, reverse: true) {
      pageInfo { hasNextPage endCursor }
      nodes {
        lineItems(first: 20) {
          nodes { quantity product { id title } }
        }
      }
    }
  }
`;

const WINDSOR = `#graphql
  query Windsor {
    product(handle: "chaqueta-encerada-windsor-verde") {
      title
      handle
      description
      priceRange { minVariantPrice { amount currencyCode } }
      compareAtPriceRange { minVariantPrice { amount } }
      images(first: 3) { nodes { url } }
      metafields(identifiers: [{namespace: "reviews", key: "rating"}, {namespace: "reviews", key: "rating_count"}]) {
        key
        value
      }
    }
  }
`;

const BOTAS = `#graphql
  query Botas {
    product(handle: "botas-gamuza-lariat") {
      title
      handle
      description
      priceRange { minVariantPrice { amount currencyCode } }
      compareAtPriceRange { minVariantPrice { amount } }
      images(first: 3) { nodes { url } }
      metafields(identifiers: [{namespace: "reviews", key: "rating"}, {namespace: "reviews", key: "count"}]) {
        key
        value
      }
    }
  }
`;

const COMBO = `#graphql
  query Combo {
    camisa: product(handle: "camisa-outdoor-proteccion-solar-upf-50") {
      title
      handle
      description
      images(first: 4) { nodes { url } }
      variants(first: 40) { nodes { id title price { amount currencyCode } availableForSale image { url } } }
      metafields(identifiers: [{namespace: "reviews", key: "rating"}, {namespace: "reviews", key: "rating_count"}]) {
        key
        value
      }
    }
    g1: product(handle: "gorra-camuflada-heritage") {
      title
      handle
      description
      images(first: 2) { nodes { url } }
      variants(first: 10) { nodes { id title price { amount currencyCode } availableForSale image { url } } }
    }
    g2: product(handle: "gorra-bull") {
      title
      handle
      description
      images(first: 2) { nodes { url } }
      variants(first: 10) { nodes { id title price { amount currencyCode } availableForSale image { url } } }
    }
    g3: product(handle: "gorra-camp-trucker") {
      title
      handle
      description
      images(first: 2) { nodes { url } }
      variants(first: 10) { nodes { id title price { amount currencyCode } availableForSale image { url } } }
    }
    g4: product(handle: "gorra-andina") {
      title
      handle
      description
      images(first: 2) { nodes { url } }
      variants(first: 10) { nodes { id title price { amount currencyCode } availableForSale image { url } } }
    }
  }
`;

const COMBO_CHQ = `#graphql
  query ComboChaquetasHome {
    sahara: product(handle: "chaqueta-impermeable-sahara") {
      title
      featuredImage { url altText }
    }
    mojave: product(handle: "chaqueta-impermeable-mojave") {
      title
      featuredImage { url altText }
    }
    rubicon: product(handle: "chaqueta-impermeable-rubicon") {
      title
      featuredImage { url altText }
    }
  }
`;

const CHAQUETAS = `#graphql
  query Chaquetas {
    collection(handle: "chaquetas-mujer") {
      products(first: 12) {
        nodes {
          id title handle description availableForSale
          priceRange { minVariantPrice { amount currencyCode } }
      compareAtPriceRange { minVariantPrice { amount } }
          images(first: 4) { nodes { url } }
          metafields(identifiers: [{namespace: "reviews", key: "rating"}, {namespace: "reviews", key: "rating_count"}]) {
            key
            value
          }
        }
      }
    }
  }
`;

const CHAQUETAS_HOMBRE = `#graphql
  query ChaquetasHombre {
    collection(handle: "chaquetas-hombre") {
      products(first: 16) {
        nodes {
          id title handle description availableForSale
          priceRange { minVariantPrice { amount currencyCode } }
      compareAtPriceRange { minVariantPrice { amount } }
          images(first: 4) { nodes { url } }
          metafields(identifiers: [{namespace: "reviews", key: "rating"}, {namespace: "reviews", key: "rating_count"}]) {
            key
            value
          }
        }
      }
    }
  }
`;

const HANDLES_MUJER = `#graphql
  query HandlesMujer {
    collection(handle: "chaquetas-mujer") {
      products(first: 50) { nodes { handle } }
    }
  }
`;

const CAMISAS = `#graphql
  query Camisas {
    collection(handle: "camisetas") {
      products(first: 16, sortKey: BEST_SELLING) {
        nodes {
          id title handle description availableForSale
          priceRange { minVariantPrice { amount currencyCode } }
      compareAtPriceRange { minVariantPrice { amount } }
          images(first: 4) { nodes { url } }
          metafields(identifiers: [{namespace: "reviews", key: "rating"}, {namespace: "reviews", key: "rating_count"}]) {
            key
            value
          }
        }
      }
    }
  }
`;

const CATEGORIAS = `#graphql
  query Categorias {
    gorras: collection(handle: "gorras") {
      title
      image { url }
      products(first: 1) { nodes { images(first: 1) { nodes { url } } } }
    }
    camisas: collection(handle: "camisetas") {
      title
      image { url }
      products(first: 1) { nodes { images(first: 1) { nodes { url } } } }
    }
    botas: collection(handle: "botas-1") {
      title
      image { url }
      products(first: 1) { nodes { images(first: 1) { nodes { url } } } }
    }
    chaquetas: collection(handle: "chaquetas") {
      title
      image { url }
      products(first: 1) { nodes { images(first: 1) { nodes { url } } } }
    }
    sacos: collection(handle: "bordados") {
      title
      image { url }
      products(first: 1) { nodes { images(first: 1) { nodes { url } } } }
    }
  }
`;

const GORRAS = `#graphql
  query Gorras {
    collection(handle: "gorras") {
      products(first: 6, sortKey: BEST_SELLING) {
        nodes {
          id title handle availableForSale
          description
          priceRange { minVariantPrice { amount currencyCode } }
      compareAtPriceRange { minVariantPrice { amount } }
          images(first: 4) { nodes { url } }
          metafields(identifiers: [{namespace: "reviews", key: "rating"}, {namespace: "reviews", key: "rating_count"}]) {
            key
            value
          }
        }
      }
    }
  }
`;

const TOP_PRODUCTOS = `#graphql
  query TopProductos($ids: [ID!]!) {
    nodes(ids: $ids) {
      ... on Product {
        id
        title
        handle
        description
        priceRange { minVariantPrice { amount currencyCode } }
      compareAtPriceRange { minVariantPrice { amount } }
        images(first: 4) { nodes { url altText } }
        metafields(identifiers: [{namespace: "reviews", key: "rating"}, {namespace: "reviews", key: "rating_count"}]) {
          key
          value
        }
      }
    }
  }
`;

// Los cuatro que Camilo quiere fijos en "Lo más vendido" del home.
// Se piden por handle para que precio, foto y stock sigan viniendo de Shopify.
const CURADOS = [
  'camisa-outdoor-proteccion-solar-upf-50',
  'gorra-1',
  'botas-gamuza-lariat',
  'chaqueta-windsor',
];

const CAMPOS_TARJETA = `
  id
  title
  handle
  description
  priceRange { minVariantPrice { amount currencyCode } }
  compareAtPriceRange { minVariantPrice { amount } }
  images(first: 4) { nodes { url altText } }
  metafields(identifiers: [{namespace: "reviews", key: "rating"}, {namespace: "reviews", key: "rating_count"}]) {
    key
    value
  }
`;

function consultaCurados(handles) {
  const vars = handles.map((_, i) => `$h${i + 1}: String!`).join(', ');
  const campos = handles.map((_, i) => `p${i + 1}: product(handle: $h${i + 1}) {${CAMPOS_TARJETA}}`).join('\n');
  return `#graphql
  query Curados(${vars}) {
    ${campos}
  }
`;
}

function estrellas(nodos) {
  const lista = (nodos || []).filter(Boolean);
  const rating = lista.find((m) => m.key === 'rating');
  const cuenta = lista.find((m) => m.key === 'rating_count');
  let valor = 0;
  if (rating?.value) {
    try {
      valor = Number(JSON.parse(rating.value).value) || 0;
    } catch {
      valor = Number(rating.value) || 0;
    }
  }
  return {valor, cuenta: Number(cuenta?.value) || 0};
}

export async function loader({context}) {
  // en el laboratorio las fotos de Shopify deben verse al instante, sin caché de consulta
  const fresco = import.meta.env.DEV ? {cache: context.storefront.CacheNone()} : undefined;
  const dominio = context.env.PUBLIC_STORE_DOMAIN;
  const token = context.env.SHOPIFY_ADMIN_TOKEN;
  const desde = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);

  const unidades = new Map();
  const titulos = new Map();

  // el ranking de pedidos va en paralelo con el catálogo.
  // Es una función y no una promesa suelta: si el catálogo viene del caché
  // no tiene sentido ir a pedir los pedidos otra vez.
  const calcularRanking = async () => {
  if (dominio && token) {
    let cursor = null;
    try {
      for (let pagina = 0; pagina < 4; pagina++) {
        const r = await fetch(`https://${dominio}/admin/api/2025-01/graphql.json`, {
          method: 'POST',
          headers: {'Content-Type': 'application/json', 'X-Shopify-Access-Token': token},
          body: JSON.stringify({
            query: ADMIN_PEDIDOS,
            variables: {cursor, desde: `created_at:>=${desde} AND financial_status:paid`},
          }),
        });
        const d = await r.json();
        const o = d?.data?.orders;
        if (!o) break;
        for (const pedido of o.nodes) {
          for (const li of pedido.lineItems.nodes) {
            const p = li.product;
            if (!p) continue;
            if (/combo|pack/i.test(p.title)) continue;
            unidades.set(p.id, (unidades.get(p.id) || 0) + li.quantity);
            titulos.set(p.id, p.title);
          }
        }
        if (!o.pageInfo.hasNextPage) break;
        cursor = o.pageInfo.endCursor;
      }
    } catch (e) {
      console.error('ranking:', e.message);
    }
  }

  };

  // El catalogo del home se guarda 3 minutos: son siete consultas que no
  // cambian entre un toque y otro, y sin esto cada vuelta al inicio las
  // volvia a pedir todas.
  const [gorrasData, chaquetasData, chaquetasHombreData, handlesMujerData, comboData, windsorData, camisasData, catsData, botasData, comboChqData] =
    await recordar('home-catalogo', 3, async () =>
      Promise.all([
        context.storefront.query(GORRAS, fresco),
        context.storefront.query(CHAQUETAS, fresco),
        context.storefront.query(CHAQUETAS_HOMBRE, fresco),
        context.storefront.query(HANDLES_MUJER, fresco),
        context.storefront.query(COMBO, fresco),
        context.storefront.query(WINDSOR, fresco),
        context.storefront.query(CAMISAS, fresco),
        context.storefront.query(CATEGORIAS, fresco),
        context.storefront.query(BOTAS, fresco),
        context.storefront.query(COMBO_CHQ, fresco),
        calcularRanking(),
      ]),
    );

  // Los mas vendidos se recalculan cada 10 minutos. Antes cada visita al
  // home encadenaba tres viajes a Shopify solo para esto.
  const productos = await recordar('home-mas-vendidos', 10, async () => {
    const ids = [...unidades.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id]) => id);

    let lista = [];
    if (ids.length) {
      const d = await context.storefront.query(TOP_PRODUCTOS, {variables: {ids}});
      const porId = new Map((d.nodes || []).filter(Boolean).map((p) => [p.id, p]));
      lista = ids.map((id) => porId.get(id)).filter(Boolean);
    }

    // si el mes viene flojo, completa con los mas vendidos del catalogo
    if (lista.length < 8) {
      const d = await context.storefront.query(`#graphql
        query Relleno { products(first: 12, sortKey: BEST_SELLING) {
          nodes { id title handle priceRange { minVariantPrice { amount currencyCode } }
        compareAtPriceRange { minVariantPrice { amount } } images(first: 4) { nodes { url altText } } }
        } }`);
      const vistos = new Set(lista.map((p) => p.id));
      for (const p of d.products.nodes) {
        if (lista.length >= 8) break;
        if (vistos.has(p.id) || /combo|pack/i.test(p.title)) continue;
        lista.push(p);
      }
    }
    return lista;
  });

  const curadosData = await recordar('home-curados', 10, () =>
    context.storefront.query(consultaCurados(CURADOS), {
      variables: Object.fromEntries(CURADOS.map((h, i) => [`h${i + 1}`, h])),
    }),
  );
  const listaCurada = CURADOS.map((_, i) => curadosData[`p${i + 1}`]).filter(Boolean);
  // si alguno de los cuatro no responde, el home no se queda sin sección
  const fuenteVendidos = listaCurada.length ? listaCurada : productos;

  const fmt = new Intl.NumberFormat('es-CO', {style: 'currency', currency: 'COP', maximumFractionDigits: 0});

  // el CDN de Shopify sirve el tamaño que se le pida: evita bajar 2000 px para una tarjeta
  const optimizar = (url, ancho) => {
    if (!url) return '';
    const sep = url.includes('?') ? '&' : '?';
    return `${url}${sep}width=${ancho}`;
  };

  const gorras = (gorrasData.collection?.products.nodes || []).map((p) => ({
    id: p.id,
    disponible: p.availableForSale,
    titulo: p.title,
    handle: p.handle,
    precio: fmt.format(Number(p.priceRange.minVariantPrice.amount)),
    antes: Number(p.compareAtPriceRange?.minVariantPrice?.amount) > 0 &&
      Number(p.compareAtPriceRange.minVariantPrice.amount) > Number(p.priceRange.minVariantPrice.amount)
      ? fmt.format(Number(p.compareAtPriceRange.minVariantPrice.amount))
      : null,
    imgs: p.images.nodes.slice(0, 2).map((n) => optimizar(n.url, 420)),
    img1: optimizar(p.images.nodes[0]?.url, 420),
    img2: optimizar(p.images.nodes[1]?.url || p.images.nodes[0]?.url, 420),
    desc: (p.description || '').replace(/\s+/g, ' ').trim().slice(0, 165),
    ...estrellas(p.metafields),
  }));

  const chaquetas = (chaquetasData.collection?.products.nodes || []).map((p) => ({
    id: p.id,
    disponible: p.availableForSale,
    titulo: p.title,
    handle: p.handle,
    precio: fmt.format(Number(p.priceRange.minVariantPrice.amount)),
    antes: Number(p.compareAtPriceRange?.minVariantPrice?.amount) > 0 &&
      Number(p.compareAtPriceRange.minVariantPrice.amount) > Number(p.priceRange.minVariantPrice.amount)
      ? fmt.format(Number(p.compareAtPriceRange.minVariantPrice.amount))
      : null,
    imgs: p.images.nodes.slice(0, 2).map((n) => optimizar(n.url, 420)),
    img1: optimizar(p.images.nodes[0]?.url, 420),
    img2: optimizar(p.images.nodes[1]?.url || p.images.nodes[0]?.url, 420),
    desc: (p.description || '').replace(/\s+/g, ' ').trim().slice(0, 165),
    ...estrellas(p.metafields),
  }));

  // Chaquetas de hombre: solo las que se pueden comprar y que no esten tambien
  // en la coleccion de mujer, para que la seccion no muestre prendas de mujer.
  const handlesMujer = new Set(
    (handlesMujerData.collection?.products.nodes || []).map((p) => p.handle)
  );
  const chaquetasHombre = (chaquetasHombreData.collection?.products.nodes || [])
    .filter((p) => p.availableForSale && !handlesMujer.has(p.handle))
    .slice(0, 10)
    .map((p) => ({
      id: p.id,
      disponible: p.availableForSale,
      titulo: p.title,
      handle: p.handle,
      precio: fmt.format(Number(p.priceRange.minVariantPrice.amount)),
      antes: Number(p.compareAtPriceRange?.minVariantPrice?.amount) > 0 &&
        Number(p.compareAtPriceRange.minVariantPrice.amount) > Number(p.priceRange.minVariantPrice.amount)
        ? fmt.format(Number(p.compareAtPriceRange.minVariantPrice.amount))
        : null,
      imgs: p.images.nodes.slice(0, 2).map((n) => optimizar(n.url, 420)),
      img1: optimizar(p.images.nodes[0]?.url, 420),
      img2: optimizar(p.images.nodes[1]?.url || p.images.nodes[0]?.url, 420),
      desc: (p.description || '').replace(/\s+/g, ' ').trim().slice(0, 165),
      ...estrellas(p.metafields),
    }));

  const aItem = (p) => {
    if (!p) return null;
    // la primera variante puede estar agotada: se usa una que si se pueda comprar
    const v = p.variants.nodes.find((x) => x.availableForSale) || p.variants.nodes[0];
    return {
      titulo: p.title,
      handle: p.handle,
      desc: (p.description || '').replace(/\s+/g, ' ').trim().slice(0, 165),
      imgs: p.images.nodes.slice(0, 2).map((n) => optimizar(n.url, 420)),
      variantId: v.id,
      variantes: p.variants.nodes.map((x) => ({
        id: x.id,
        titulo: x.title,
        disponible: x.availableForSale,
        img: optimizar((x.image?.url || p.images.nodes[0]?.url || ''), 300),
      })),
      precio: fmt.format(Number(v.price.amount)),
      precioNum: Number(v.price.amount),
      ...estrellas(p.metafields),
    };
  };

  // Combo: la camisa + cuatro gorras de baja rotación (impulsa las que menos salen)
  const gorrasCombo = [comboData.g1, comboData.g2, comboData.g3, comboData.g4]
    .map(aItem)
    .filter((g) => g && g.variantes.some((v) => v.disponible));
  const combo = {
    camisa: aItem(comboData.camisa),
    gorras: gorrasCombo,
  };

  const w = windsorData.product;
  const destacada = w
    ? {
        titulo: w.title,
        handle: w.handle,
        precio: fmt.format(Number(w.priceRange.minVariantPrice.amount)),
    antes: w.compareAtPriceRange?.minVariantPrice?.amount &&
      Number(w.compareAtPriceRange.minVariantPrice.amount) > Number(w.priceRange.minVariantPrice.amount)
      ? fmt.format(Number(w.compareAtPriceRange.minVariantPrice.amount))
      : null,
        desc: (() => {
          const t = (w.description || '')
            .replace(/\s+/g, ' ')
            .replace(/^entrega:[^.]*\.\s*/i, '')
            .trim();
          const frases = t.match(/[^.!?]+[.!?]+/g) || [];
          const dos = frases.slice(0, 2).join(' ').replace(/\s+/g, ' ').trim();
          return dos.length > 40 ? dos : t.slice(0, 170);
        })(),
        imgs: w.images.nodes.slice(0, 2).map((n) => optimizar(n.url, 900)),
        recorte: '/windsor-recorte.webp',
        ...estrellas(w.metafields),
      }
    : null;

  const camisas = (camisasData.collection?.products?.nodes || [])
    .filter((p) => !p.handle.startsWith('combo-'))
    .map((p) => ({
      id: p.id,
      disponible: p.availableForSale,
      titulo: p.title,
      handle: p.handle,
      precio: fmt.format(Number(p.priceRange.minVariantPrice.amount)),
    antes: Number(p.compareAtPriceRange?.minVariantPrice?.amount) > 0 &&
      Number(p.compareAtPriceRange.minVariantPrice.amount) > Number(p.priceRange.minVariantPrice.amount)
      ? fmt.format(Number(p.compareAtPriceRange.minVariantPrice.amount))
      : null,
      imgs: p.images.nodes.slice(0, 2).map((n) => optimizar(n.url, 440)),
      desc: (p.description || '').replace(/\s+/g, ' ').trim().slice(0, 165),
      unidades: 0,
      ...estrellas(p.metafields),
    }));

  const cats = [
    {clave: 'gorras', titulo: 'Gorras', handle: 'gorras'},
    {clave: 'chaquetas', titulo: 'Chaquetas', handle: 'chaquetas'},
    {clave: 'camisas', titulo: 'Camisas y camisetas', handle: 'camisetas'},
    {clave: 'botas', titulo: 'Botas', handle: 'botas-1'},
  ]
    .map((c) => {
      const col = catsData[c.clave];
      const foto =
        col?.image?.url ||
        col?.products?.nodes?.[0]?.images?.nodes?.[0]?.url ||
        null;
      const locales = {
        gorras: '/col/gorras.webp',
        chaquetas: '/col/chaquetas-portada.webp',
        camisas: '/col/camisas.webp',
      };
      return {...c, img: locales[c.clave] || (foto ? optimizar(foto, 700) : null)};
    })
    .filter((c) => c.img);

  const b = botasData.product;
  const botas = b
    ? {
        titulo: b.title,
        handle: b.handle,
        precio: fmt.format(Number(b.priceRange.minVariantPrice.amount)),
    antes: b.compareAtPriceRange?.minVariantPrice?.amount &&
      Number(b.compareAtPriceRange.minVariantPrice.amount) > Number(b.priceRange.minVariantPrice.amount)
      ? fmt.format(Number(b.compareAtPriceRange.minVariantPrice.amount))
      : null,
        desc: (() => {
          const t = (b.description || '').replace(/\s+/g, ' ').trim();
          const frases = t.match(/[^.!?]+[.!?]+/g) || [];
          const dos = frases.slice(0, 2).join(' ').replace(/\s+/g, ' ').trim();
          return dos.length > 40 ? dos : t.slice(0, 170);
        })(),
        imgs: b.images.nodes.slice(0, 2).map((n) => optimizar(n.url, 900)),
        ...estrellas(b.metafields),
      }
    : null;

  const comboChq = ['sahara', 'mojave', 'rubicon']
    .map((k) => comboChqData?.[k])
    .filter(Boolean)
    .map((p) => ({
      corto: p.title.replace(/^Chaqueta\s+impermeable\s+/i, ''),
      img: optimizar(p.featuredImage?.url, 520),
      alt: p.featuredImage?.altText || p.title,
    }));

  return {
    destacada,
    botas,
    camisas,
    cats,
    combo,
    comboChq,
    gorras,
    chaquetas,
    chaquetasHombre,
    vendidos: fuenteVendidos.map((p) => ({
      id: p.id,
      titulo: p.title,
      handle: p.handle,
      precio: fmt.format(Number(p.priceRange.minVariantPrice.amount)),
    antes: Number(p.compareAtPriceRange?.minVariantPrice?.amount) > 0 &&
      Number(p.compareAtPriceRange.minVariantPrice.amount) > Number(p.priceRange.minVariantPrice.amount)
      ? fmt.format(Number(p.compareAtPriceRange.minVariantPrice.amount))
      : null,
      imgs: p.images.nodes.slice(0, 2).map((n) => optimizar(n.url, 420)),
      img1: optimizar(p.images.nodes[0]?.url, 440),
      img2: optimizar(p.images.nodes[1]?.url || p.images.nodes[0]?.url, 440),
      desc: (p.description || '').replace(/\s+/g, ' ').trim().slice(0, 165),
      unidades: unidades.get(p.id) || 0,
      ...estrellas(p.metafields),
    })),
  };
}

const DESCRIPCION_HOME =
  'Chaquetas enceradas, botas de cuero y gorras de faena. Prendas para el frío, el barro y el camino, con envío a toda Colombia.';

export const meta = () => [
  {title: 'The Ranch — Chaquetas, botas y gorras para durar'},
  {name: 'description', content: DESCRIPCION_HOME},
  {tagName: 'link', rel: 'canonical', href: 'https://ranch.com.co/'},
  {property: 'og:type', content: 'website'},
  {property: 'og:site_name', content: 'The Ranch'},
  {property: 'og:locale', content: 'es_CO'},
  {property: 'og:title', content: 'The Ranch — Chaquetas, botas y gorras para durar'},
  {property: 'og:description', content: DESCRIPCION_HOME},
  {property: 'og:url', content: 'https://ranch.com.co/'},
  {property: 'og:image', content: 'https://ranch.com.co/col/chaquetas-portada.webp'},
  {name: 'twitter:card', content: 'summary_large_image'},
];

function Estrellas({valor, cuenta}) {
  if (!valor) return null;
  const pct = Math.max(0, Math.min(100, (valor / 5) * 100));
  return (
    <span className="hn-stars">
      <span className="hn-stars-icon">
        <span className="hn-stars-bg" aria-hidden="true">★★★★★</span>
        <span className="hn-stars-fg" style={{width: `${pct}%`}} aria-hidden="true">★★★★★</span>
      </span>
      <span className="hn-stars-num">
        {valor.toFixed(1)}
        {cuenta ? ` (${cuenta})` : ''}
      </span>
    </span>
  );
}

export default function HomeNuevo() {
  const wrap = useRef(null);
  const hero = useRef(null);
  const [enCesta, setEnCesta] = useState(0);
  const {oculto: barraOculta, pegado: barraPegada} = useHeaderScroll({alto: 120});

  useEffect(() => {
    const leer = () => setEnCesta(getCartCount());
    leer();
    window.addEventListener('ranch-cart-updated', leer);
    return () => window.removeEventListener('ranch-cart-updated', leer);
  }, []);
  const {vendidos, gorras, chaquetas, chaquetasHombre, combo, comboChq, destacada, camisas, cats, botas} = useLoaderData();


  return (
    <div className="hn-root">
      <header
        className={
          'hn-bar' +
          (barraPegada ? ' is-pegada' : '') +
          (barraOculta ? ' is-oculto' : '')
        }
      >
        <MenuLateral />
        <Link to="/" className="hn-logo" aria-label="The Ranch">
          <img src={barraPegada ? '/logo-tinta.png' : '/logo-crema.png'} alt="The Ranch" width="92" height="33" />
        </Link>
        <span className="hn-bag">
          <Buscador tono={barraPegada ? 'oscuro' : 'claro'} />
          <Carroza />
        </span>
      </header>

      <div className="hn-wrap" ref={wrap}>
        <section className="hn-hero" ref={hero}>
          <HeroBurn src="/hero-jinete.webp" wrapRef={wrap} alt="Jinete con gorra The Ranch a caballo" />

          <div className="hn-bottom">
            <h1 className="hn-title">
              <span className="hn-line hn-thin">No nacimos</span>
              <span className="hn-line hn-bold">para que fuera fácil.</span>
              <span className="hn-line hn-thin">Nacimos para</span>
              <span className="hn-line hn-bold">hacerlo bien.</span>
            </h1>


            <a href="#colecciones" className="hn-cta">
              Explorar colecciones
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
          </div>

        </section>
      </div>

      <section className="hn-cats" id="colecciones">
        {/* campaña: no reemplaza nada del home, se suma entre el hero y las colecciones */}
        <section className="hn-bf" aria-label="Descuentos">
          <Link to="/black-friday" prefetch="intent" className="hn-bf-in">
            <span className="hn-bf-strip" aria-hidden="true" />
            <span className="hn-bf-kicker">Descuentos · 27 al 30 de noviembre</span>
            <span className="hn-bf-title">
              Hasta <em>53%</em>
              <br />
              en la selección.
            </span>
            <span className="hn-bf-txt">
              Botas de niño y de mujer, chaquetas, camisas y el pack de cinco gorras.
            </span>
            <span className="hn-bf-cta">
              Ver las ofertas
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </Link>
        </section>


        <div className="hn-cats-head">
          <p className="hn-cats-eyebrow">Explora</p>
          <h2 className="hn-cats-title">Colecciones</h2>
        </div>

        <nav className="hn-cats-row" aria-label="Colecciones">
          {CATS.map((c) => (
            <Link key={c.handle} to={`/collections/${c.handle}`} className="hn-cat">
              <span
                className="hn-cat-thumb"
                style={c.img ? {backgroundImage: `url(${c.img})`} : undefined}
              >
                {!c.img && <span className="hn-cat-ph">{c.nombre.slice(0, 3)}</span>}
              </span>
              <span className="hn-cat-name">{c.nombre}</span>
            </Link>
          ))}
        </nav>

        <section className="hn-top" aria-label="Lo más vendido del mes">
          <header className="hn-top-head">
            <p className="hn-top-eyebrow">Lo más vendido</p>
            <h2 className="hn-top-title">Este mes</h2>
          </header>

          <Rail>
            {vendidos.map((p, i) => (
              <Tarjeta key={p.id} p={p} prioridad={i < 2} badge="Más vendido" ruta="/products/" />
            ))}
          </Rail>

          <Link to="/combo-gorras" className="hn-promo">
            <img src="/promo-gorras.webp" alt="Cinco gorras The Ranch" loading="lazy" decoding="async" />
            <span className="hn-promo-copy">
              <span className="hn-promo-eyebrow">El combo</span>
              <span className="hn-promo-title">Cinco gorras.<br />Quinientos mil.</span>
              <span className="hn-promo-cta">
                Ver el combo
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </span>
          </Link>

        <section className="hn-gorras" aria-label="Colección de gorras">
          <header className="hn-gorras-head">
            <div>
              <p className="hn-gorras-eyebrow">Colección</p>
              <h2 className="hn-gorras-title">Gorras</h2>
            </div>
            <Link to="/collections/gorras" className="hn-gorras-link">
              Ver todas
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </header>

          <Rail className="hn-rail-gorras">
            {gorras.map((p) => (
              <Tarjeta key={p.id} p={p} badge="Gorra" ruta="/products/" />
            ))}
          </Rail>
        </section>

        {chaquetasHombre?.length > 0 && (
          <section className="hn-gorras" aria-label="Colección de chaquetas de hombre">
            <header className="hn-gorras-head hn-head-largo">
              <div>
                <p className="hn-gorras-eyebrow">Colección</p>
                <h2 className="hn-gorras-title">Chaquetas de hombre</h2>
              </div>
              <Link to="/collections/chaquetas-hombre" className="hn-gorras-link">
                Ver todas
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </header>

            <Rail className="hn-rail-chaquetas">
              {chaquetasHombre.map((p) => (
                <Tarjeta key={p.id} p={p} badge="Chaqueta" ruta="/products/" />
              ))}
            </Rail>
          </section>
        )}

        {comboChq?.length > 0 && (
          <section className="hn-combochq" aria-label="Super combo de dos chaquetas">
            <Link to="/combo-chaquetas" prefetch="intent" className="hn-combochq-in">
              <span className="hn-combochq-strip" aria-hidden="true" />
              <span className="hn-combochq-txt">
                <span className="hn-combochq-kicker">Super combo</span>
                <span className="hn-combochq-title">
                  Dos chaquetas
                  <br />
                  por <em>$190.000</em>
                </span>
                <span className="hn-combochq-sub">
                  Sahara, Mojave o Rubicon. Elige dos, cada una en su talla.
                </span>
                <span className="hn-combochq-cta">
                  Armar mi combo
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </span>
              <span className="hn-combochq-fotos">
                {comboChq.map((c) => (
                  <img key={c.corto} src={c.img} alt={c.alt} loading="lazy" decoding="async" />
                ))}
              </span>
            </Link>
          </section>
        )}

        <Lienzo />

        <section className="hn-gorras" aria-label="Colección de chaquetas de mujer">
          <header className="hn-gorras-head">
            <div>
              <p className="hn-gorras-eyebrow">Colección</p>
              <h2 className="hn-gorras-title">Chaquetas de mujer</h2>
            </div>
            <Link to="/collections/chaquetas-mujer" className="hn-gorras-link">
              Ver todas
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </header>

          <div className="hn-rail-flechas">
            <button
              type="button"
              aria-label="Chaquetas anteriores"
              onClick={() => moverRail('rail-chaquetas', -1)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Más chaquetas"
              onClick={() => moverRail('rail-chaquetas', 1)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="hn-rail hn-rail-chaquetas" id="rail-chaquetas">
            {chaquetas.map((p) => (
              <Tarjeta key={p.id} p={p} badge="Mujer" ruta="/products/" />
            ))}
          </div>
        </section>

        <Combo combo={combo} />

        <Destacada p={destacada} numero="01" tono="verde" />

        <section className="hn-gorras hn-camisas" aria-label="Camisas y camisetas">
          <header className="hn-gorras-head">
            <div>
              <p className="hn-gorras-eyebrow">Colección</p>
              <h2 className="hn-gorras-title">Camisas</h2>
            </div>
            <Link to="/collections/camisetas" className="hn-gorras-link">
              Ver todas
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </header>

          <Rail className="hn-rail-camisas">
            {camisas.map((p) => (
              <Tarjeta
                key={p.id}
                p={p}
                badge={p.handle.startsWith('camiseta') ? 'Camiseta' : 'Camisa'}
                ruta="/products/"
              />
            ))}
          </Rail>
        </section>

        <Categorias cats={cats} />

        <Sellos />

        <Resenas />

        <Destacada p={botas} numero="02" tono="caoba" encuadre="escena" />

        <section className="hn-bonos" aria-label="Bonos de regalo">
          <Link to="/bonos" className="hn-bonos-in">
            <span className="hn-bonos-kicker">Bono de regalo</span>
            <span className="hn-bonos-title">Regala The Ranch.</span>
            <span className="hn-bonos-txt">
              Elige el monto y quien lo reciba lo gasta en lo que quiera del
              catálogo. Llega a su correo el mismo día.
            </span>
            <span className="hn-bonos-montos">
              <span>$25.000</span>
              <span>$50.000</span>
              <span>$100.000</span>
              <span>$200.000</span>
            </span>
            <span className="hn-bonos-cta">Quiero mi bono</span>
            <span className="hn-bonos-nota">
              Nominativo · vale un año · solo en la web
            </span>
          </Link>
        </section>

        <Pie />

        </section>
      </section>

    </div>
  );
}
