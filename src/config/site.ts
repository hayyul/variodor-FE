/** Business details and photos shown across the public pages. */
export const PHONE_DISPLAY = '+389 78 346 253';
export const PHONE_HREF = 'tel:+38978346253';
export const WHATSAPP_NUMBER = '38978346253';
export const EMAIL = 'demirel1972@yahoo.com';
export const ADDRESS = '18-ti Noemvri, Gostivar 1230';
export const MAP_HREF = 'https://maps.google.com/?q=18-ti+Noemvri+Gostivar+1230';

export const CATEGORIES = ['interior', 'exterior', 'windows'] as const;

export const CATEGORY_PHOTOS: Record<(typeof CATEGORIES)[number], string> = {
  interior:
    'https://app.yildiz.com/products_render/R_VDA_MONO_SOHO_NATUREL_GRI.jpg',
  exterior:
    'https://www.premierwindows.uk.com/wp-content/uploads/2021/03/Anthracite-door-with-side-panels-1.jpg',
  windows:
    'https://i.pinimg.com/1200x/cd/6b/f5/cd6bf58bfe1511b3b72d9d03e864c1bf.jpg',
};

export const formatPrice = (n: number) =>
  new Intl.NumberFormat('mk-MK', { maximumFractionDigits: 0 }).format(n) +
  ' ден';
