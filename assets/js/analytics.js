(() => {
  const id = document.querySelector('meta[name="ga-measurement-id"]')?.content;
  const choiceKey = 'pots-and-bowls-analytics-choice';
  if (!id) return;
  const load = () => {
    if (window.gtag) return;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.append(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id);
    window.dispatchEvent(new Event('restaurant-analytics-ready'));
    if (document.body.dataset.pageType === 'menu') window.gtag('event', 'view_menu', { menu_name: document.body.dataset.menuName });
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (link.classList.contains('guide-promo')) {
        window.gtag('event', 'select_promotion', {promotion_id:'blossom_discover', creative_slot:'guide_footer', page_path:location.pathname, language:document.documentElement.lang});
        return;
      }
      const details = { page_path: location.pathname, language: document.documentElement.lang };
      const whatsapp = link.hostname === 'wa.me';
      const phone = link.protocol === 'tel:';
      const email = link.protocol === 'mailto:';
      const map = link.hostname === 'maps.app.goo.gl' || href.includes('google.com/maps');
      const number = (whatsapp || phone) ? link.pathname.replace(/\D/g, '') : '';
      const restaurant = { '50664403850': 'pascual', '50684925051': 'playa_grande', '50685005950': 'las_catalinas' }[number]
        || (map && { '/5hfDzeNkyH8QvWZw8': 'playa_grande', '/t5t8pPE7hECMAvz17': 'las_catalinas' }[link.pathname])
        || (/playa-grande/.test(location.pathname) ? 'playa_grande' : /las-catalinas/.test(location.pathname) ? 'las_catalinas' : undefined);
      if (restaurant) details.restaurant = restaurant;
      if (whatsapp || phone || email || map) {
        details.contact_method = whatsapp ? 'whatsapp' : phone ? 'phone' : email ? 'email' : 'map';
        window.gtag('event', whatsapp ? 'reservation_whatsapp' : map ? 'directions_click' : 'contact_click', details);
      } else if (href.includes('instagram.com') || href.includes('facebook.com')) {
        window.gtag('event', 'social_click', { ...details, network: link.hostname });
      } else if (link.origin === location.origin && /\/menu[-/]/.test(link.pathname)) {
        window.gtag('event', 'select_menu', { ...details, menu_path: link.pathname });
      }
    });
  };
  const choice = localStorage.getItem(choiceKey);
  if (choice === 'accepted') return load();
  if (choice === 'declined') return;
  const banner = document.createElement('aside');
  const isSpanish = document.documentElement.lang.toLowerCase().startsWith('es');
  const copy = isSpanish
    ? { message: 'Usamos analíticas opcionales para entender el uso del sitio.', privacy: 'Privacidad', privacyUrl: '/es/privacidad/', decline: 'Rechazar', accept: 'Aceptar analíticas' }
    : { message: 'We use optional analytics to understand site use.', privacy: 'Privacy', privacyUrl: '/privacy/', decline: 'Decline', accept: 'Accept analytics' };
  banner.className = 'analytics-notice';
  banner.innerHTML = `<p>${copy.message} <a href="${copy.privacyUrl}">${copy.privacy}</a></p><button type="button" data-choice="declined">${copy.decline}</button><button type="button" data-choice="accepted">${copy.accept}</button>`;
  banner.addEventListener('click', (event) => {
    const choice = event.target.dataset.choice;
    if (!choice) return;
    localStorage.setItem(choiceKey, choice);
    banner.remove();
    if (choice === 'accepted') load();
  });
  document.body.append(banner);
})();
