import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ADDRESS,
  CATEGORIES,
  EMAIL,
  MAP_HREF,
  PHONE_DISPLAY,
  PHONE_HREF,
} from '../config/site';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="grid gap-12 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <img src="/logos/vario-logo.png" alt="Variodor" className="h-16 w-16 object-contain" />
            <p className="mt-5 max-w-[26ch]">{t('footer.tagline')}</p>
          </div>
          <div>
            <h2>{t('footer.links')}</h2>
            <ul>
              <li><Link to="/">{t('footer.home')}</Link></li>
              {CATEGORIES.map((key) => (
                <li key={key}>
                  <Link to={`/catalog?cat=${key}`}>{t(`admin.filters.${key}`)}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>{t('footer.contact')}</h2>
            <ul>
              <li><a href={PHONE_HREF}>{PHONE_DISPLAY}</a></li>
              <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
              <li><a href={MAP_HREF} target="_blank" rel="noopener noreferrer">{ADDRESS}</a></li>
            </ul>
          </div>
        </div>
        <p className="site-footer-legal">
          {t('footer.copyright', { year: new Date().getFullYear() })}. {t('footer.rights')}
        </p>
      </div>
    </footer>
  );
}
