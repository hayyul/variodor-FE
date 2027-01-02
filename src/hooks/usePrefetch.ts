import { useEffect } from 'react';
import { useStore } from '../store';
import { getApiUrl } from '../config/api';

/** The door scene on the home page is still on screen. */
const atTheDoor = () => {
  const hero = document.querySelector('.hero');
  return !!hero && hero.getBoundingClientRect().bottom > 0;
};

/** Resolves once the page has not been scrolled for a moment, away from the door. */
const scrollPause = (quietFor: number) =>
  new Promise<void>((resolve) => {
    const done = () => {
      // Scrolling on restarts the wait, so there is nothing to poll here.
      if (atTheDoor()) return;
      window.removeEventListener('scroll', restart);
      resolve();
    };
    const restart = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(done, quietFor);
    };
    let timer = window.setTimeout(done, quietFor);
    window.addEventListener('scroll', restart, { passive: true });
  });

export const usePrefetch = () => {
  const cacheProducts = useStore((state) => state.cacheProducts);
  const getCachedProducts = useStore((state) => state.getCachedProducts);
  const cacheProductDetails = useStore((state) => state.cacheProductDetails);
  const getCachedProductDetails = useStore((state) => state.getCachedProductDetails);

  useEffect(() => {
    // Product lists are several megabytes, and unpacking them freezes a phone for
    // a moment. So phones wait for a pause in scrolling, past the door scene, and
    // leave decoding photos for later.
    const phone = window.matchMedia('(pointer: coarse)').matches;
    let cancelled = false;

    const prefetchAll = async () => {
      const categories = ['interior', 'exterior', 'windows'];

      for (const category of categories) {
        if (phone) await scrollPause(1500);
        if (cancelled) return;
        // Skip if already cached
        if (getCachedProducts(category)) continue;

        try {
          const response = await fetch(
            getApiUrl(`/api/products?category=${category}`)
          );
          const data = await response.json();
          if (!response.ok || !Array.isArray(data)) continue;
          cacheProducts(category, data);

          // Preload all product images and cache product details
          data.forEach((product: any) => {
            // Cache individual product details
            if (product.id && !getCachedProductDetails(product.id)) {
              cacheProductDetails(product.id, product);
            }

            // Preload images
            if (!phone && product.images && product.images.length > 0) {
              product.images.forEach((imgUrl: string) => {
                const img = new Image();
                img.src = imgUrl;
              });
            }
          });
        } catch (error) {
          console.error(`Failed to prefetch ${category}:`, error);
        }
      }
    };

    // Start prefetching after a small delay
    const timer = setTimeout(prefetchAll, 1000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);
};
