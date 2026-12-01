(() => {
  const donate = 'https://www.gofundme.com/f/help-get-dave-home-zmb8q';
  const album = 'https://harbourtown.bandcamp.com/album/dark-outside';
  const allAlbums = 'https://harbourtown.bandcamp.com/';
  const slug = location.pathname.replace(/\/+$/, '').split('/').pop() || 'index';
  const path = slug === 'home' ? 'index.html' : slug.replace(/\.html$/, '') + '.html';
  const isAppeal = path === 'help-get-dave-home.html';
  const ukDate = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const today = ['year','month','day'].map(type => ukDate.find(p => p.type === type).value).join('-');
  const gigUpcoming = today <= '2026-12-05';
  const external = 'target="_blank" rel="noopener noreferrer"';
  const gig = gigUpcoming ? '<div class="appeal-event"><strong>The “Get Dave Home” gig</strong><p>Saturday 5 December 2026 · From 4.30pm until close<br>The Barley Mow, Southsea<br>Free entry · Donations welcome</p><a href="/gigs.html">See upcoming gigs →</a></div>' : '';
  const links = '<div class="appeal-actions"><a class="button appeal-donate-button" href="'+donate+'" '+external+'>Donate on GoFundMe →</a><a class="button appeal-album-button" href="'+album+'" '+external+'>Buy Dark Outside →</a></div>';
  const copy = '<p>Our friend and fellow musician Dave Allen needs our help to return home to Portsmouth following life-changing complications after surgery. We are raising money to help fund essential adaptations to his home, so he can return to sunny Pompey and be with his family. Please support the appeal by making a donation or buying an album.</p><p>All proceeds we receive from album sales on Bandcamp will go towards the appeal. In particular, <em>Dark Outside</em> by Scarlet Town features Dave on lead vocals and harmonica so would be a great way to support this cause.</p>';
  const poster = gigUpcoming ? '<figure class="appeal-poster" hidden><img src="/assets/get-dave-home-poster.webp" alt="Get Dave Home fundraising gig poster: 5 December, 4.30pm until close at the Barley Mow, Southsea. Help us reach our £20,000 target." loading="lazy"></figure>' : '';
  const detail = '<p class="eyebrow">A cause close to our hearts</p><h2>Help get Dave <em>home.</em></h2>'+copy+links+'<p><a href="'+allAlbums+'" '+external+'>Explore all our albums on Bandcamp →</a></p>'+gig+poster;
  function revealPoster(root) {
    const figure = root.querySelector('.appeal-poster');
    const img = figure?.querySelector('img');
    if (!img) return;
    const reveal = () => { if (img.naturalWidth) figure.hidden = false; };
    img.loading = 'eager';
    img.addEventListener('load', reveal, {once:true});
    if(img.complete) reveal();
  }
  function showPopup() {
    let seen = false;
    try { seen = sessionStorage.getItem('ht-dave-appeal-seen') === '1'; } catch {}
    if (seen || isAppeal) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'appeal-dialog';
    dialog.setAttribute('aria-labelledby','appeal-dialog-title');
    dialog.innerHTML = '<button class="appeal-close" type="button" aria-label="Close fundraising appeal">×</button><p class="eyebrow">A cause close to our hearts</p><h2 id="appeal-dialog-title">Help get Dave <em>home.</em></h2>'+copy+links+gig+'<p><a href="/help-get-dave-home.html">More about the appeal →</a></p><p class="appeal-thanks">Thank you for your support, from all of us at Harbour Town.</p>';
    document.body.append(dialog);
    if (typeof dialog.showModal !== 'function') { dialog.remove(); return; }
    const open = () => {
      if (document.querySelector('dialog[open]')) return;
      dialog.showModal();
      try { sessionStorage.setItem('ht-dave-appeal-seen','1'); } catch {}
    };
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if(e.target === dialog) { const r=dialog.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close(); } });
    setTimeout(open, 2000);
  }
  fetch('/api/campaign', {cache:'no-store'}).then(async response => {
    if (!response.ok) throw Error('Campaign unavailable');
    return response.json();
  }).then(data => {
    if (data.enabled !== true) { if(isAppeal) location.replace('/index.html'); return; }
    const nav = document.querySelector('.site-nav');
    if(nav) {
      const link = document.createElement('a');
      link.className='appeal-nav'; link.href='/help-get-dave-home.html'; link.textContent='Help get Dave home';
      nav.append(link);
    }
    if(isAppeal) {
      const target=document.querySelector('[data-appeal-page]');
      if(target) { target.innerHTML=detail; revealPoster(target); }
      return;
    }
    const section=document.createElement('section');
    section.className='appeal-section';
    if(path==='music.html') {
      section.innerHTML='<div class="wrap appeal-content">'+detail+'</div>';
      revealPoster(section);
    }
    if(path==='index.html' || path==='gigs.html') {
      if(gigUpcoming) {
        const figure = document.createElement('figure');
        figure.className = 'appeal-poster appeal-poster-only';
        figure.hidden = true;
        figure.innerHTML = '<a href="/gigs.html#upcoming-gigs" aria-label="View upcoming gigs"><img src="/assets/get-dave-home-poster.webp" alt="Get Dave Home fundraising gig: Saturday 5 December, from 4.30pm at the Barley Mow, Southsea" loading="lazy"></a>';
        const img = figure.querySelector('img');
        const reveal = () => { if(img.naturalWidth) figure.hidden = false; };
        img.loading = 'eager';
        img.addEventListener('load', reveal, {once:true});
        const anchor = document.querySelector(path==='index.html' ? '.full-hero' : '.gigs-intro');
        if(anchor) { anchor.after(figure); if(img.complete) reveal(); }
      }
    } else if(path==='music.html') {
      const hero=document.querySelector('.music-hero'); if(hero) hero.after(section);
      const scarlet=document.querySelector('.record-list a[href*="dark-outside"]');
      if(scarlet) {scarlet.classList.add('appeal-highlight'); scarlet.querySelector('span:last-child').textContent='BUY TO SUPPORT DAVE →';}
    } else {
      const footer=document.querySelector('.site-footer');
      if(footer) {section.innerHTML='<div class="wrap appeal-mini"><strong>Help get Dave home.</strong><a href="/help-get-dave-home.html">Support the appeal →</a></div>'; footer.before(section);}
    }
    showPopup();
  }).catch(() => { if(isAppeal) location.replace('/index.html'); });
})();
