import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
}

export const useSEO = ({ title, description, canonicalUrl, isActive = true }: SEOProps & { isActive?: boolean }) => {
  useEffect(() => {
    if (!isActive) return;

    const originalTitle = document.title;
    const originalCanonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || 'https://www.waaxtu-immo.org/';
    
    // Update Title
    if (title) {
      document.title = title;
    }

    // Update Meta Description
    let originalDescription = '';
    let metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      originalDescription = metaDescription.getAttribute('content') || '';
    } else {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    
    if (description) {
      metaDescription.setAttribute('content', description);
    }

    // Update Canonical URL
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    
    if (canonicalUrl) {
      canonicalLink.setAttribute('href', canonicalUrl);
      
      // Update History URL without reloading (helps with SEO bots simulating clicks)
      if (window.history.pushState) {
        const url = new URL(canonicalUrl);
        window.history.replaceState(null, '', url.pathname + url.search);
      }
    }

    return () => {
      // Revert on cleanup or when inactive
      document.title = originalTitle;
      if (metaDescription && originalDescription) {
        metaDescription.setAttribute('content', originalDescription);
      }
      if (canonicalLink) {
        canonicalLink.setAttribute('href', originalCanonical);
      }
      if (window.history.pushState) {
        window.history.replaceState(null, '', '/');
      }
    };
  }, [title, description, canonicalUrl, isActive]);
};
