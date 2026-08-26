// Thin API client. All screens go through this wrapper.
window.Api = (function () {
  const BASE = '../api';

  async function get(path, params = {}) {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    const url = `${BASE}${path}${query ? `?${query}` : ''}`;

    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    const body = await response.json().catch(() => null);

    if (!response.ok || !body || body.success !== true) {
      throw new Error((body && body.error) || `Request failed (${response.status})`);
    }
    return body.data;
  }

  return {
    ownerOverview: (locationId) => get('/owner/overview.php', { location_id: locationId }),
  };
})();
