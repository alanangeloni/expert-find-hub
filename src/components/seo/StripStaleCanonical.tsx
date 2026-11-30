import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { stripHomepageCanonical } from '@/lib/stripHomepageCanonical';

// Client navigations reuse the document that was served for the first URL.
// Remove a homepage canonical as soon as the path is no longer home.
const StripStaleCanonical = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    stripHomepageCanonical(pathname);
  }, [pathname]);

  return null;
};

export default StripStaleCanonical;
