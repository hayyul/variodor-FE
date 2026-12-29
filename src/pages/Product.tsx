import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getApiUrl } from '../config/api';
import {
  PHONE_DISPLAY,
  PHONE_HREF,
  WHATSAPP_NUMBER,
  formatPrice,
} from '../config/site';
import { useStore } from '../store';

export default function Product() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const navigate = useNavigate();
  // Prefer the already loaded list, so a door opened from the catalogue is instant.
  const product = useStore(
    (state) =>
      state.productDetailsCache[id] ??
      Object.values(state.productsCache)
        .flat()
        .find((p) => p.id === id),
  );
  const missing = useStore((state) => state.failedRequest === `missing:${id}`);
  const offline = useStore((state) => state.failedRequest === `product:${id}`);
  const index = useStore((state) => state.galleryIndex);
  const setGalleryIndex = useStore((state) => state.setGalleryIndex);
  const cacheProductDetails = useStore((state) => state.cacheProductDetails);
  const setFailedRequest = useStore((state) => state.setFailedRequest);

  useEffect(() => {
    setGalleryIndex(0);
    if (!id || product) return;
    setFailedRequest(null);
    fetch(getApiUrl('/api/products/' + encodeURIComponent(id)))
      .then(async (r) => {
        const data = r.ok ? await r.json() : null;
        if (data?.id) cacheProductDetails(id, data);
        else setFailedRequest(`${r.status < 500 ? 'missing' : 'product'}:${id}`);
      })
      .catch((error) => {
        console.error('Failed to load product:', error);
        setFailedRequest(`product:${id}`);
      });
  }, [id]);

  if (!product) {
    return (
      <section className="notice min-h-[80svh]">
        <div className="shell" role="status">
          <p>{t(missing ? 'product.notFound' : offline ? 'catalog.error' : 'catalog.loading')}</p>
          {(missing || offline) && (
            <Link to="/catalog" className="btn btn-brand">
              {t('product.allProducts')}
            </Link>
          )}
        </div>
      </section>
    );
  }

  const images = product.images ?? [];
  const specs = Object.entries(product.specs || {}).filter(([, v]) => v);
  const order = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `${t('product.contact')}: ${product.name}`,
  )}`;

  return (
    <article className="product">
      <div className="product-wall">
        {images.length > 0 && (
          <div className="door-photo" data-cat={product.category}>
            <img src={images[index] ?? images[0]} alt={product.name} />
          </div>
        )}
        {images.length > 1 && (
          <div className="product-thumbs">
            {images.map((src, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${t('product.photo')} ${i + 1}`}
                aria-pressed={i === index}
                onClick={() => setGalleryIndex(i)}
              >
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="product-copy">
        <button type="button" onClick={() => navigate(-1)} className="text-link">
          {t('product.back')}
        </button>
        <h1 className="page-title">{product.name}</h1>
        <p className="product-price">
          {product.price_mkd === 0
            ? t('product.priceOnRequest')
            : formatPrice(product.price_mkd)}
        </p>
        <div className="product-actions">
          <a href={order} target="_blank" rel="noopener noreferrer" className="btn btn-brand">
            {t('product.contact')}
          </a>
          <a href={PHONE_HREF} className="btn btn-line">
            {PHONE_DISPLAY}
          </a>
        </div>
        {product.description && (
          <p className="product-description">{product.description}</p>
        )}
        {specs.length > 0 && (
          <>
            <h2 className="font-display">{t('product.specifications')}</h2>
            <dl className="specs">
              {specs.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
        <Link to={`/catalog?cat=${product.category}`} className="text-link">
          {t('product.allProducts')}
        </Link>
      </div>
    </article>
  );
}
