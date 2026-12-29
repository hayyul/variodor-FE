import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Door from '../components/Door';
import Reveal from '../components/Reveal';
import { getApiUrl } from '../config/api';
import {
  ADDRESS,
  EMAIL,
  MAP_HREF,
  PHONE_DISPLAY,
  PHONE_HREF,
  formatPrice,
} from '../config/site';
import { useDoorTransition } from '../hooks/useDoorTransition';
import { useStore } from '../store';

function Contact() {
  const { t } = useTranslation();
  const lines = [
    { label: t('catalog.contact.phone'), value: PHONE_DISPLAY, href: PHONE_HREF },
    { label: t('catalog.contact.email'), value: EMAIL, href: `mailto:${EMAIL}` },
    { label: t('catalog.contact.address'), value: ADDRESS, href: MAP_HREF },
  ];
  return (
    <section className="contact">
      <div className="shell contact-grid">
        <div className="contact-copy">
          <Reveal as="h1" className="page-title">
            {t('catalog.contact.title')}
          </Reveal>
          <p className="mt-6 max-w-[34ch] text-lg text-graphite">
            {t('catalog.contact.intro')}
          </p>
          <dl className="contact-lines">
            {lines.map((line, i) => (
              <Reveal key={line.label} delay={120 + i * 90}>
                <dt>{line.label}</dt>
                <dd className="font-display">
                  <a
                    href={line.href}
                    {...(line.href === MAP_HREF
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {})}
                  >
                    {line.value}
                  </a>
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
        <div className="contact-door" aria-hidden="true">
          <Door finish="anthracite">
            <div className="door-glow" />
          </Door>
        </div>
      </div>
    </section>
  );
}

function Showroom({ cat }: { cat: string }) {
  const { t } = useTranslation();
  const products = useStore((state) => state.productsCache[cat]);
  const failed = useStore((state) => state.failedRequest === cat);
  const cacheProducts = useStore((state) => state.cacheProducts);
  const setFailedRequest = useStore((state) => state.setFailedRequest);
  const followDoor = useDoorTransition();

  const load = async () => {
    setFailedRequest(null);
    try {
      const response = await fetch(getApiUrl(`/api/products?category=${cat}`));
      const data = await response.json();
      if (!response.ok || !Array.isArray(data)) throw new Error('Bad response');
      cacheProducts(cat, data);
    } catch (error) {
      console.error('Failed to load products:', error);
      setFailedRequest(cat);
    }
  };

  useEffect(() => {
    if (!products) load();
  }, [cat]);

  const known = ['interior', 'exterior', 'windows'].includes(cat);

  return (
    <section className="showroom" data-cat={cat}>
      <div className="shell showroom-head">
        <Reveal as="h1" className="page-title">
          {t(`catalog.categories.${known ? cat : 'interior'}`)}
        </Reveal>
        <p className="max-w-[40ch] text-lg text-graphite">
          {known && t(`home.products.${cat}Desc`)}
        </p>
      </div>

      {products?.length ? (
        <ul className="bays">
          {products.map((p, i) => (
            <li key={p.id}>
              <Reveal kind="light" delay={(i % 4) * 140}>
                <Link
                  to={`/product/${encodeURIComponent(p.id)}`}
                  onClick={(e) => followDoor(e, `/product/${encodeURIComponent(p.id)}`)}
                  className="bay"
                >
                  <div className="bay-wall">
                    {p.images[0] && (
                      <div className="door-photo" data-cat={cat}>
                        <img src={p.images[0]} alt="" loading="lazy" decoding="async" />
                      </div>
                    )}
                  </div>
                  <div className="bay-label">
                    <h2 className="font-display">{p.name}</h2>
                    <p>
                      {p.price_mkd === 0
                        ? t('product.priceOnRequest')
                        : formatPrice(p.price_mkd)}
                    </p>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      ) : products || failed ? (
        <div className="notice">
          <div className="shell">
            <p>{t(failed && !products ? 'catalog.error' : 'catalog.empty')}</p>
            {failed && !products ? (
              <button type="button" className="btn btn-brand" onClick={load}>
                {t('catalog.retry')}
              </button>
            ) : (
              <a href={PHONE_HREF} className="btn btn-brand">
                {PHONE_DISPLAY}
              </a>
            )}
          </div>
        </div>
      ) : (
        <div role="status">
          <span className="sr-only">{t('catalog.loading')}</span>
          <ul className="bays" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="bay bay-loading">
                <div className="bay-wall">
                  <div className="bay-ghost" style={{ animationDelay: `${i * 160}ms` }} />
                </div>
                <div className="bay-label" />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default function Catalog() {
  const [params] = useSearchParams();
  const cat = params.get('cat') || 'interior';
  return cat === 'contact' ? <Contact /> : <Showroom key={cat} cat={cat} />;
}
