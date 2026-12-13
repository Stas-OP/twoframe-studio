// The same files serve the preview and the future production domain.
// Enable only after testing incoming mail and replies from the studio inbox.
(() => {
  const domain = 'twoframe.tech';
  const email = 'hello@twoframe.tech';
  const inboxVerified = false;
  const production = [domain, 'www.' + domain].includes(location.hostname);
  if (!production) return;

  const path = location.pathname.replace(/index\.html$/, '');
  const url = new URL(path, 'https://' + domain);
  if (url.hostname !== domain) return;
  const canonical = document.createElement('link');
  canonical.rel = 'canonical';
  canonical.href = url.href;
  const og = document.createElement('meta');
  og.setAttribute('property', 'og:url');
  og.content = url.href;
  document.head.append(canonical, og);
  const footer = document.querySelector('.footer-left');
  if (footer) {
    const home = document.createElement('a');
    home.href = 'https://' + domain + '/';
    home.textContent = domain;
    footer.append(home);
  }
  if (!inboxVerified) return;
  const panel = document.querySelector('.direct-email-block');
  if (panel) {
    const link = document.createElement('a');
    link.href = 'mailto:' + email;
    link.textContent = email;
    link.className = 'direct-email-link';
    panel.append(link);
  }
})();
