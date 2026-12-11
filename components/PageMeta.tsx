import React, { useEffect } from 'react';
import { BRANDING } from '../constants';

interface PageMetaProps {
  title: string;
  description: string;
  path?: string;
}

const BASE_URL = 'https://jettutor.vercel.app';

const setMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const PageMeta: React.FC<PageMetaProps> = ({ title, description, path = '/' }) => {
  useEffect(() => {
    const cleanPath = path === '/' ? '' : path;
    const fullUrl = `${BASE_URL}${cleanPath}`;
    const fullTitle = title.includes(BRANDING.fullName)
      ? title
      : `${title} | ${BRANDING.fullName}`;

    document.title = fullTitle;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:title', fullTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', fullUrl);
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', description);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = fullUrl;
  }, [title, description, path]);

  return null;
};

export default PageMeta;
