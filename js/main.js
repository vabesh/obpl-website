/* ORBITBeyond India — shared behaviours */
(function () {
  'use strict';

  /* ---------- Konark-wheel inspired orbit mark ---------- */
  function chakra(spokes, size, stroke) {
    spokes = spokes || 8; size = size || 100; stroke = stroke || 1.2;
    var c = size / 2, r1 = size * .47, r2 = size * .36, r3 = size * .12, out = [];
    out.push('<svg viewBox="0 0 ' + size + ' ' + size + '" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="' + stroke + '">');
    out.push('<circle cx="' + c + '" cy="' + c + '" r="' + r1 + '"/>');
    out.push('<circle cx="' + c + '" cy="' + c + '" r="' + r2 + '" stroke-dasharray="3 5"/>');
    out.push('<circle cx="' + c + '" cy="' + c + '" r="' + r3 + '"/>');
    for (var i = 0; i < spokes; i++) {
      var a = (i / spokes) * Math.PI * 2, a2 = a + Math.PI / spokes;
      out.push('<line x1="' + (c + Math.cos(a) * r3) + '" y1="' + (c + Math.sin(a) * r3) + '" x2="' + (c + Math.cos(a) * r1) + '" y2="' + (c + Math.sin(a) * r1) + '"/>');
      out.push('<circle cx="' + (c + Math.cos(a2) * r2) + '" cy="' + (c + Math.sin(a2) * r2) + '" r="' + (size * .018) + '" fill="currentColor" stroke="none"/>');
      out.push('<circle cx="' + (c + Math.cos(a) * r1) + '" cy="' + (c + Math.sin(a) * r1) + '" r="' + (size * .03) + '" fill="#06081a"/>');
    }
    out.push('<circle cx="' + c + '" cy="' + c + '" r="' + (size * .035) + '" fill="currentColor" stroke="none"/>');
    out.push('</svg>');
    return out.join('');
  }
  window.OBChakra = chakra;
  document.querySelectorAll('[data-chakra]').forEach(function (el) {
    var n = parseInt(el.getAttribute('data-chakra'), 10) || 8;
    el.innerHTML = chakra(n, 100, parseFloat(el.getAttribute('data-stroke')) || 1.2);
  });

  /* ---------- preloader ---------- */
  var loader = document.getElementById('loader');
  if (loader) {
    var done = function () { loader.classList.add('done'); document.body.classList.add('ready'); };
    window.addEventListener('load', function () { setTimeout(done, 1500); });
    setTimeout(done, 4200);
  } else { document.body.classList.add('ready'); }

  /* ---------- nav ---------- */
  var nav = document.querySelector('.nav');
  var onScroll = function () { if (nav) nav.classList.toggle('scrolled', window.scrollY > 24); };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  var burger = document.querySelector('.burger'), mnav = document.querySelector('.mnav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      var o = mnav.classList.toggle('open'); burger.classList.toggle('open', o);
      document.body.style.overflow = o ? 'hidden' : '';
    });
    mnav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { mnav.classList.remove('open'); burger.classList.remove('open'); document.body.style.overflow = ''; }); });
  }
  var here = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/$/, '') || '/';
  document.querySelectorAll('.nav-links a, .mnav a').forEach(function (a) {
    var h = a.getAttribute('href').split('#')[0].replace(/\.html$/, '').replace(/^index$/, '');
    if (h.charAt(0) !== '/') h = '/' + h;
    if (h === here) a.classList.add('active');
  });

  /* ---------- reveal on scroll ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv, .roadmap, .bars-wrap').forEach(function (el) { io.observe(el); });

  /* ---------- counters ---------- */
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      var el = e.target, target = parseFloat(el.getAttribute('data-count')), pre = el.getAttribute('data-pre') || '', suf = el.getAttribute('data-suf') || '';
      var dec = (el.getAttribute('data-dec') | 0), t0 = performance.now(), dur = 1800;
      (function tick(now) {
        var p = Math.min(1, (now - t0) / dur), k = 1 - Math.pow(1 - p, 4);
        el.textContent = pre + (target * k).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + suf;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: .5 });
  document.querySelectorAll('[data-count]').forEach(function (el) { cio.observe(el); });

  /* ---------- growth bars ---------- */
  var bio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; bio.unobserve(e.target);
      e.target.querySelectorAll('.bar i').forEach(function (b, i) {
        setTimeout(function () { b.style.height = b.getAttribute('data-h'); }, 120 * i);
      });
    });
  }, { threshold: .4 });
  document.querySelectorAll('.bars').forEach(function (el) { bio.observe(el); });

  /* ---------- 3D tilt ---------- */
  var fine = window.matchMedia('(pointer:fine)').matches;
  if (fine) document.querySelectorAll('.tilt').forEach(function (card) {
    if (!card.querySelector('.shine')) { var s = document.createElement('i'); s.className = 'shine'; card.appendChild(s); }
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.transform = 'perspective(1100px) rotateX(' + ((.5 - y) * 10).toFixed(2) + 'deg) rotateY(' + ((x - .5) * 12).toFixed(2) + 'deg) translateY(-4px)';
      card.style.setProperty('--mx', (x * 100) + '%'); card.style.setProperty('--my', (y * 100) + '%');
    });
    card.addEventListener('pointerleave', function () { card.style.transform = ''; });
  });

  /* ---------- flip cards ---------- */
  document.querySelectorAll('.flip').forEach(function (f) {
    f.addEventListener('click', function () { f.classList.toggle('on'); });
    f.setAttribute('tabindex', '0');
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.classList.toggle('on'); } });
  });

  /* ---------- cursor glow ---------- */
  if (fine) {
    var g = document.createElement('div'); g.className = 'cursor-glow'; document.body.appendChild(g);
    var gx = innerWidth / 2, gy = innerHeight / 2, cx = gx, cy = gy;
    window.addEventListener('pointermove', function (e) { gx = e.clientX; gy = e.clientY; }, { passive: true });
    (function loop() { cx += (gx - cx) * .08; cy += (gy - cy) * .08; g.style.transform = 'translate(' + (cx - 260) + 'px,' + (cy - 260) + 'px)'; requestAnimationFrame(loop); })();
  }

  /* ---------- team modal ---------- */
  var TEAM = {
    siba: { img: 'assets/team-siba-2.jpg', name: 'Siba Prasad', role: 'Founder & Director', tag: 'Leadership', bio: [
      'Siba Prasad is Founder and Director of Orbit Beyond Private Limited, the Indian company recognised by DPIIT as a startup in the Aerospace & Defence and Space Technology sector.',
      'A serial entrepreneur and former Director of Finance at ConEdison Communications, educated at NYU Stern, LSE and AIM, he leads the Indian company that engineers the OB1 lander, relay orbiter, surface power, rovers, Helium-3 extraction and lunar AI compute.'] },
    krishnaswamy: { img: 'assets/team-krishnaswamy.jpg', name: 'Dr. M. Krishnaswamy', role: 'Chief Systems Engineer', tag: 'Systems', bio: [
      'Dr. M. Krishnaswamy is Chief Systems Engineer and the architect of the OB1 lunar lander, holding the systems-engineering design authority for the programme.',
      'With more than 40 years at ISRO, he served as Programme Director for Chandrayaan-1 and the Cartosat series, led the TES high-resolution imaging programme, guided IMS-1 and directed the NIUSAT nanosatellite mission.',
      'His honours include the IAA Laurel and ISRO\'s award for Overall Outstanding Contribution to Space.'] },
    shreya: { img: 'assets/team-shreya.jpg', name: 'Dr. Shreya Santra', role: 'Head of Robotics and Autonomy', tag: 'Founding member', bio: [
      'Dr. Shreya Santra leads robotics and autonomy at Orbit Beyond Private Limited, including the long-range rover platform and its AI-based autonomous navigation.',
      'She holds a PhD from Tohoku University, where she led lunar rover autonomy research, and co-led lunar-base robotics in the Moonshot programme.',
      'She is an International Astronautical Federation Emerging Space Leader.'] },
    durga: { img: 'assets/team-durga.jpg', name: 'Y. V. Durga Prasad', role: 'Lead, Propulsion and RHU', tag: 'Team member', bio: [
      'Y. V. Durga Prasad leads propulsion and the radioisotope heater unit (RHU) work, bringing more than six years of spacecraft propulsion experience.',
      'He previously worked on lander propulsion at Starops, formerly TeamIndus, taking thrusters through to hot-fire testing.'] },
    anand: { img: 'assets/team-anand-2.jpg', name: 'Anand Nagesh', role: 'Lead, Avionics', tag: 'Founding member', bio: [
      'Anand Nagesh is a spacecraft engineer at Orbit Beyond Private Limited, specialising in electrical and communication subsystems. His expertise is in embedded hardware: power supply and distribution, and telemetry, tracking and command networks.',
      'He takes spacecraft subsystems from design through to realisation using commercial off-the-shelf (COTS) components, and simulates and analyses mission scenarios in MATLAB/Simulink, LabVIEW and STK.',
      'He previously worked on lunar electrical power system and battery-management design at BigDipper, trained at ISRO ISTRAC and has authored 14 International Astronautical Congress papers.'] },
    rabindra: { img: 'assets/team-rabindra.jpg', name: 'CA Rabindra Sahu', role: 'Head, Finance and Compliance', tag: 'Founding member', bio: [
      'CA Rabindra Sahu is a founding member of Orbit Beyond Private Limited and Head of Finance and Compliance, with a background as a Growth Partner and Virtual CFO Advisor.',
      'He transforms legacy business management systems into modern digitalised management systems, advises global companies on setting up Indian subsidiaries as a transfer pricing consultant, and is a business valuer for numerous startups across India.'] },
    sashi: { img: 'assets/team-sashi.jpg', name: 'R. Sashi Sekhar', role: 'Head, Propulsion', tag: 'Propulsion', bio: [
      'R. Sashi Sekhar heads propulsion at Orbit Beyond Private Limited, responsible for the OB1 lander\'s descent and attitude-control propulsion from design through hot-fire qualification.',
      'He brings ISRO propulsion heritage to the programme.'] },
    kesava: { img: 'assets/team-kesava.jpg', name: 'Dr. V. Kesava Raju', role: 'Head of Orbiter Mission Control', tag: 'GNC', bio: [
      'Dr. V. Kesava Raju heads guidance, navigation and control, the subsystem that takes OB1 from lunar orbit to a precision touchdown.',
      'At ISRO he served as Mission Director of the Mars Orbiter Mission, India\'s first interplanetary spacecraft.'] },
    venugopalan: { img: 'assets/team-venugopalan.jpg', name: 'Dr. Venugopalan Srinivasan', role: 'Head, Electrical Power', tag: 'Power', bio: [
      'Dr. Venugopalan Srinivasan heads electrical power, spanning the lander and orbiter power systems and the VSAT vertical solar array with its RHU and battery night-survival chain.',
      'He brings ISRO spacecraft power-system heritage to the programme.'] },
    sambasiva: { img: 'assets/team-sambasiva.jpg', name: 'Dr. Sambasiva Rao Venigalla', role: 'Head, Communications', tag: 'Communications', bio: [
      'Dr. Sambasiva Rao Venigalla heads communications, covering the lander and rover links, and the communications relay orbiter.',
      'He brings ISRO spacecraft communications heritage to the programme.'] },
    alok: { img: 'assets/team-alok.jpg', name: 'Dr. Alok Shrivastav', role: 'Head, Thermal · lunar-night survival', tag: 'Thermal', bio: [
      'Dr. Alok Shrivastav heads thermal engineering, including the lunar-night survival design that keeps landers and surface assets alive through fourteen days of darkness below minus 170 °C.',
      'He brings ISRO spacecraft thermal heritage to the programme.'] },
    monica: { img: 'assets/team-monica.jpg', name: 'Monica Dey', role: 'HR & Operations Manager', tag: 'Team member', bio: [
      'Monica Dey is HR & Operations Manager at Orbit Beyond Private Limited, responsible for people operations, recruitment and the day-to-day running of the company.',
      'Corporate HR & Operations Manager with several years of progressive experience, including strong exposure to the Aerospace & Defence industry. Proven expertise across HR Operations, HR Business Partnering, Talent Attraction Strategy, Employee Lifecycle Management, Employee Engagement, Performance Management, Compliance, and Corporate Operations.',
      'Strategic and business-focused HR professional experienced in partnering with senior leadership to drive people strategy, workforce effectiveness, process transformation, organizational excellence, and employee experience. Adept at building scalable HR practices, strengthening governance, and aligning people initiatives with evolving business priorities.'] },
    rk: { img: 'assets/team-rk.jpg', name: 'Dr. R.K. Srinivasan', role: 'Head of Structures', tag: 'Structures', bio: [
      'Dr. R.K. Srinivasan heads structures, including the OB1 landing legs, shock attenuation and crushable energy absorbers.',
      'At ISRO he worked on the landing legs of Chandrayaan-2 and Chandrayaan-3.'] },
    bimal: { img: 'assets/team-bimal.jpg', name: 'Bimal Mishra', role: 'Resident Director, Odisha', tag: 'Team member', bio: [
      'Bimal Mishra is Resident Director, Odisha at Orbit Beyond Private Limited, leading its presence and engagement in the state.'] },
    dilna: { img: 'assets/team-dilna.jpg', name: 'Dilna Avinash', role: 'Manager – Government Relations, Partnerships & Outreach', tag: 'Team member', bio: [
      'Dilna Avinash has more than 24 years of experience in relationship management and global operations. She has worked with leading maritime companies as a trusted link between owners, operators, agents, recruitment partners and seafarers worldwide. Her work is known for clear communication, close attention to detail and partnerships that last.',
      'Dilna now brings this experience to space technology. Her background in managing mission-critical teams, regulatory compliance and international coordination suits the sector\'s demanding, high-stakes environment. She offers a human-centred approach to partnerships and operational readiness.'] }
  };
  var modal = document.getElementById('teamModal');
  window.openTeam = function (k) {
    var t = TEAM[k]; if (!t || !modal) return;
    var mi = modal.querySelector('img'); if (t.img) { mi.src = t.img; mi.alt = t.name; mi.style.display = ''; } else { mi.style.display = 'none'; }
    modal.querySelector('.tm-name').textContent = t.name; modal.querySelector('.tm-role').textContent = t.role;
    modal.querySelector('.tm-bio').innerHTML = t.bio.map(function (p) { return '<p>' + p + '</p>'; }).join('');
    modal.classList.add('open'); document.body.style.overflow = 'hidden';
  };
  window.closeTeam = function () { if (modal) { modal.classList.remove('open'); document.body.style.overflow = ''; } };
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) closeTeam(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeTeam(); });

  /* ---------- news: photo viewer ---------- */
  var shots = document.querySelectorAll('.post-shot');
  if (shots.length) {
    var ICO = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="' + d + '"/></svg>'; };
    var lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML = '<button class="lb-btn lb-x" aria-label="Close">' + ICO('M6 6l12 12M18 6L6 18') + '</button><button class="lb-btn lb-prev" aria-label="Previous photo">' + ICO('M19 12H5M11 6l-6 6 6 6') + '</button><button class="lb-btn lb-next" aria-label="Next photo">' + ICO('M5 12h14M13 6l6 6-6 6') + '</button><img alt="" /><div class="lb-cap"></div><div class="lb-count"></div>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb-cap'), lbCount = lb.querySelector('.lb-count'), set = [], at = 0, opener = null;
    var lbShow = function (i) {
      at = (i + set.length) % set.length;
      var cap = set[at].getAttribute('data-cap') || '';
      lbImg.src = set[at].getAttribute('href'); lbImg.alt = cap; lbCap.textContent = cap; lbCount.textContent = (at + 1) + ' / ' + set.length;
      lb.classList.toggle('single', set.length < 2);
    };
    var lbClose = function () { if (!lb.classList.contains('open')) return; lb.classList.remove('open'); document.body.style.overflow = ''; if (opener) opener.focus(); };
    shots.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault(); opener = a;
        set = [].slice.call(a.closest('.post').querySelectorAll('.post-shot'));
        lbShow(set.indexOf(a)); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus();
      });
    });
    lb.addEventListener('click', function (e) {
      if (e.target.closest('.lb-prev')) lbShow(at - 1);
      else if (e.target.closest('.lb-next')) lbShow(at + 1);
      else if (e.target !== lbImg) lbClose();
    });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') lbClose(); else if (e.key === 'ArrowLeft') lbShow(at - 1); else if (e.key === 'ArrowRight') lbShow(at + 1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50 && set.length > 1) lbShow(at + (dx < 0 ? 1 : -1)); }, { passive: true });
  }

  /* ---------- enquiry forms: sent in the background through FormSubmit, with the result shown on the page.
     Without scripts (or if the background request cannot be made) the form posts to FormSubmit the ordinary way. ---------- */
  var MAILBOX = 'dilna.a@orbitbeyond.space';
  function wireForm(form, box, okStrong, okRest) {
    var say = function (strong, rest, bad) {
      box.innerHTML = '';
      var p = document.createElement('p'), s = document.createElement('strong');
      s.textContent = strong; p.appendChild(s); p.appendChild(document.createTextNode(' ' + rest));
      box.appendChild(p); box.classList.toggle('bad', !!bad); box.hidden = false;
      box.scrollIntoView({ block: 'nearest' });
    };
    if (/[?&](sent|subscribed)=1/.test(location.search)) say(okStrong, okRest);
    if (!window.fetch) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type=submit]'), label = btn.innerHTML, data = {};
      new FormData(form).forEach(function (v, k) { if (k !== '_next') data[k] = v; });
      btn.disabled = true; btn.textContent = 'Sending…';
      var restore = function () { btn.disabled = false; btn.innerHTML = label; };
      fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (res) {
        restore();
        if (String(res.success) === 'true') { form.reset(); say(okStrong, okRest); }
        else say('Your message could not be sent.', (res.message ? res.message + ' ' : '') + 'Please email us at ' + MAILBOX + '.', true);
      }).catch(function () {
        restore();
        say('Sending from this page did not work.', 'Trying another way now. If nothing happens, please email us at ' + MAILBOX + '.', true);
        try { HTMLFormElement.prototype.submit.call(form); } catch (err) {}
      });
    });
  }
  var cForm = document.getElementById('contactForm'), cBox = document.getElementById('formSent');
  if (cForm && cBox) wireForm(cForm, cBox, 'Thank you. Your message has been sent.', 'We will reply to the email address you gave within two business days.');
  var nlForm = document.querySelector('.news-form');
  if (nlForm) {
    var nlBox = document.createElement('div'); nlBox.className = 'form-alt nl-note'; nlBox.hidden = true;
    nlForm.parentNode.insertBefore(nlBox, nlForm.nextSibling);
    wireForm(nlForm, nlBox, 'Thank you.', 'You are on the list.');
  }

  /* ---------- year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
