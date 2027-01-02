import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Door, { FINISHES } from '../components/Door';
import HeroDoor from '../components/HeroDoor';
import Reveal from '../components/Reveal';
import { CATEGORIES, CATEGORY_PHOTOS } from '../config/site';
import { useStore } from '../store';
import type { FinishKey } from '../store';

// Line drawings for each promise, traced in as they scroll into view.
const FEATURES = [
  {
    key: 'moneyback',
    art: 'M40 8 68 18V40C68 56 56 68 40 73 24 68 12 56 12 40V18ZM28 40 37 49 54 31',
  },
  {
    key: 'installation',
    art: 'M20 74V8H60V74M10 74H70M27 74V15H53V74M47 44V50M4 26H14M4 58H14M66 26H76M66 58H76',
  },
  {
    key: 'scratchResistant',
    art: 'M10 60H70V70H10ZM10 60 22 50H76L70 60M76 50V60L70 70M30 40 58 12 66 20 38 48 28 50Z',
  },
  {
    key: 'softClose',
    art: 'M14 74V8H50V74M6 74H74M14 8 38 18V74M32 44V50M56 30Q66 40 56 52M64 24Q78 40 64 58',
  },
] as const;

const MATERIALS = ['wood', 'metal', 'glass', 'pvc', 'steel'] as const;

function Collections() {
  const { t } = useTranslation();
  return (
    <section className="py-14 md:py-20">
      <div className="shell">
        <Reveal as="h2" className="section-title">
          {t('home.products.title')}
        </Reveal>
      </div>
      <Reveal kind="wipe" className="panels">
        {CATEGORIES.map((key) => (
          <Link key={key} to={`/catalog?cat=${key}`} className="panel" data-cat={key}>
            <img src={CATEGORY_PHOTOS[key]} alt="" decoding="async" />
            <div className="panel-copy">
              <h3 className="font-display">{t(`catalog.categories.${key}`)}</h3>
              <div className="panel-more">
                <p>{t(`home.products.${key}Desc`)}</p>
              </div>
            </div>
          </Link>
        ))}
      </Reveal>
    </section>
  );
}

function FinishRoom() {
  const { t } = useTranslation();
  const finish = useStore((state) => state.finish);
  const setFinish = useStore((state) => state.setFinish);

  return (
    <section
      className="finish-room"
      style={{ '--room': FINISHES[finish].wall } as CSSProperties}
    >
      <div className="shell finish-grid">
        <div className="finish-stage" aria-hidden="true">
          <Door finish={finish} className="finish-door" />
        </div>
        <div className="finish-copy">
          <Reveal as="h2" className="section-title">
            {t('home.materials.title')}
          </Reveal>
          <p className="mt-6 max-w-[36ch] text-lg">{t('home.materials.intro')}</p>
          <div role="radiogroup" aria-label={t('home.materials.choose')} className="swatches">
            {(Object.keys(FINISHES) as FinishKey[]).map((key) => (
              <label key={key} className="swatch">
                <input
                  type="radio"
                  name="finish"
                  value={key}
                  checked={finish === key}
                  onChange={() => setFinish(key)}
                />
                <span className="swatch-chip" style={{ background: FINISHES[key].color }} />
                <span>{t(`home.materials.finishes.${key}`)}</span>
              </label>
            ))}
          </div>
          <ul className="materials">
            {MATERIALS.map((key) => (
              <li key={key}>{t(`home.materials.list.${key}`)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Features() {
  const { t } = useTranslation();
  return (
    <section className="bg-ink py-16 text-paper md:py-24">
      <div className="shell features-grid">
        <Reveal as="h2" className="section-title features-title">
          {t('home.features.title')}
        </Reveal>
        <ul>
          {FEATURES.map((feature) => (
            <li key={feature.key}>
              <Reveal kind="draw" className="feature">
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <path d={feature.art} pathLength={1} />
                </svg>
                <div>
                  <h3 className="font-display">{t(`home.features.${feature.key}`)}</h3>
                  <p>{t(`home.features.${feature.key}Desc`)}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// The phone, email and address are in the footer right below, so they aren't repeated here.
function ContactBand() {
  const { t } = useTranslation();
  return (
    <section className="bg-brand py-7 text-white md:py-8">
      <div className="shell contact-band">
        <h2 className="font-display">{t('catalog.contact.intro')}</h2>
        <Link to="/catalog?cat=contact" className="btn btn-line">
          {t('catalog.contact.title')}
        </Link>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <HeroDoor />
      <Collections />
      <FinishRoom />
      <Features />
      <ContactBand />
    </>
  );
}
