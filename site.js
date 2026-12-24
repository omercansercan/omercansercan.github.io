{
  const kok = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const bolumler = $$('main > section'), sakin = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- sekmeler: her bölümün kendi adresi var (#research gibi) ----
  let ilk = true;
  const goster = () => {
    const id = bolumler.some(b => b.id === location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
    bolumler.forEach(b => b.classList.toggle('acik', b.id === id));
    $$('nav a').forEach(a => { if (a.hash === '#' + id) { a.setAttribute('aria-current', 'page'); if (!ilk) a.scrollIntoView({ block: 'nearest', inline: 'center' }); } else a.removeAttribute('aria-current'); });
    baslik(id);
    if (!ilk) { scrollTo(0, 0); $('main').focus({ preventScroll: true }); }
    ilk = false;
  };
  const baslik = id => { const a = $(`nav a[href="#${id}"] [lang=${kok.lang}]`); document.title = id === 'overview' ? 'Ömer Can Sercan' : `${a.textContent} | Ömer Can Sercan`; };
  addEventListener('hashchange', () => { if (location.hash === '#icerik') return $('main').focus(); document.startViewTransition && !sakin.matches ? document.startViewTransition(goster) : goster(); });

  $('#dil').onclick = () => { kok.lang = kok.lang === 'tr' ? 'en' : 'tr'; try { localStorage.setItem('dil', kok.lang); } catch (e) {} baslik($('section.acik').id); };
  $('#yazdir').onclick = () => print();

  goster();
}
