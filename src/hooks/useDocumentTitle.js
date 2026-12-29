import { useEffect } from 'react';
import { SITE_NAME } from '../lib/config';

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} · ${SITE_NAME}`
      : `${SITE_NAME} — Learn open source by making real contributions`;
  }, [title]);
}
