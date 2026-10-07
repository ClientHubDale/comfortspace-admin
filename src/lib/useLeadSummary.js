import { useCallback, useEffect, useState } from 'react';
import { leadsApi } from './api';

const EVENT = 'cs:leads-changed';

/** Call after changing an enquiry so every badge and count refreshes at once. */
export const notifyLeadsChanged = () => window.dispatchEvent(new Event(EVENT));

/**
 * Enquiry counts per status (+ the latest few). Refreshes every minute, when the
 * window regains focus, and whenever an enquiry is changed elsewhere in the admin.
 */
export function useLeadSummary() {
  const [summary, setSummary] = useState(null);

  const refresh = useCallback(() => {
    leadsApi
      .summary()
      .then(setSummary)
      .catch(() => {}); // a missed refresh is fine — the next one will catch up
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    window.addEventListener(EVENT, refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
      window.removeEventListener(EVENT, refresh);
    };
  }, [refresh]);

  return { summary, refresh };
}
