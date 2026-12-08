/* Clínica Thaís Azevedo — interações */
(() => {
  const WA_NUMBER = '5561991390797';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- loader ---------- */
  const start = performance.now();
  const finishLoad = () => {
    const wait = Math.max(0, 1400 - (performance.now() - start));
    setTimeout(() => {
      $('#loader').classList.add('is-done');
      document.body.classList.add('is-ready');
      setTimeout(() => document.body.classList.add('is-bloomed'), 2600);
    }, reduce ? 0 : wait);
  };
  if (document.readyState === 'complete') finishLoad();
  else window.addEventListener('load', finishLoad);
  setTimeout(finishLoad, 3500); // segurança

  $('#year').textContent = new Date().getFullYear();

  /* ---------- header + menu ---------- */
  const header = $('#header');
  const burger = $('#burger');
  const nav = $('#nav');
  const toggleMenu = (open) => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.classList.toggle('is-locked', open);
  };
  burger.addEventListener('click', () => toggleMenu(!nav.classList.contains('is-open')));
  $$('a, button', nav).forEach(el => el.addEventListener('click', () => toggleMenu(false)));

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { threshold: .18 });
  $$('.reveal, .step').forEach(el => io.observe(el));

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, pre = el.dataset.prefix || '';
      const t0 = performance.now(), dur = 1800;
      const tick = now => {
        const p = clamp((now - t0) / dur, 0, 1), k = 1 - Math.pow(1 - p, 3);
        el.textContent = pre + Math.round(end * k).toLocaleString('pt-BR');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cio.unobserve(el);
    });
  }, { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- hero bloom: hover labels ---------- */
  const caption = $('#bloomCaption');
  const defaultCaption = caption.textContent;
  $$('.bpetal').forEach(p => {
    p.addEventListener('mouseenter', () => { p.classList.add('is-hover'); caption.textContent = p.dataset.label; });
    p.addEventListener('mouseleave', () => { p.classList.remove('is-hover'); caption.textContent = defaultCaption; });
    p.addEventListener('click', () => {
      const map = { 'Fisioterapia Ortopédica': 0, 'Fisioterapia Pélvica': 1, 'Fisioterapia na DTM': 2, 'Pilates': 3, 'Acupuntura': 4 };
      setPetal(map[p.dataset.label] ?? 0, true);
      $('#especialidades').scrollIntoView({ behavior: 'smooth' });
    });
  });
  const style = document.createElement('style');
  style.textContent = '.is-bloomed .bpetal{transition:transform .7s cubic-bezier(.22,.8,.2,1),opacity .6s}';
  document.head.appendChild(style);

  /* ---------- manifesto: palavras acendem com o scroll ---------- */
  const mText = $('#manifestoText');
  mText.innerHTML = mText.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const words = $$('.w', mText);

  /* ---------- haste (timeline) ---------- */
  const stem = $('#stem');
  const nodes = $$('.stem__node', stem);

  /* ---------- scroll loop ---------- */
  const bloomRot = $('#bloomRot');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, vh = innerHeight;
    header.classList.toggle('is-solid', y > 40);
    if (!reduce) bloomRot.style.transform = `rotate(${y * 0.05}deg)`;

    const r = mText.getBoundingClientRect();
    const p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));

    const s = stem.getBoundingClientRect();
    const sp = clamp((vh * 0.72 - s.top) / s.height, 0, 1);
    stem.style.setProperty('--stem', 400 * (1 - sp));
    nodes.forEach(nd => nd.classList.toggle('is-on', nd.getBoundingClientRect().top < vh * 0.72));
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- especialidades: flor interativa ---------- */
  const SPECS = [
    { t: 'Fisioterapia Ortopédica & Pós-operatório', img: 'assets/img/mobilidade.webp', form: 'Fisioterapia Ortopédica / Pós-operatório',
      p: 'Da dor no joelho à recuperação de uma cirurgia: avaliamos movimento, força e mobilidade para devolver autonomia ao seu dia a dia — com exercícios terapêuticos, terapia manual e fortalecimento progressivo.',
      f: ['Dores na coluna e no pescoço', 'Lesões de joelho, ombro e tornozelo', 'Reabilitação pós-cirúrgica', 'Tendinites e bursites', 'Mobilidade e fortalecimento'] },
    { t: 'Fisioterapia Pélvica', img: 'assets/img/sala-pelvica.webp', form: 'Fisioterapia Pélvica',
      p: 'Dedicada à saúde da mulher e ao assoalho pélvico, conduzida com discrição, acolhimento e técnica — em uma sala reservada exclusivamente para esse cuidado.',
      f: ['Incontinência urinária', 'Gestação e pós-parto', 'Dor pélvica', 'Preparação para o parto', 'Fortalecimento do assoalho pélvico'] },
    { t: 'Fisioterapia na DTM', img: 'assets/img/dtm.webp', form: 'Fisioterapia na DTM',
      p: 'As disfunções temporomandibulares pedem acompanhamento especializado. Tratamos a articulação da mandíbula e a musculatura da face e do pescoço para aliviar dor e tensão.',
      f: ['Dor ou estalos na mandíbula', 'Bruxismo e apertamento', 'Dor de cabeça tensional', 'Dificuldade para abrir a boca', 'Tensão na face e no pescoço'] },
    { t: 'Pilates', img: 'assets/img/pilates.webp', form: 'Pilates',
      p: 'Método de condicionamento físico e alongamento criado por Joseph Pilates no início do século XX — a Contrologia. Força, postura e consciência corporal com movimentos precisos e acompanhamento próximo.',
      f: ['Postura e coluna', 'Fortalecimento do core', 'Flexibilidade', 'Gestantes e pós-parto', 'Prevenção de lesões'] },
    { t: 'Acupuntura', img: 'assets/img/sala-acupuntura.webp', form: 'Acupuntura',
      p: 'Originária da China, a acupuntura atua pela inserção de agulhas finas em pontos específicos do corpo, tratando a pessoa como um todo — o físico e o equilíbrio emocional.',
      f: ['Dores crônicas', 'Ansiedade e estresse', 'Insônia', 'Enxaqueca', 'Tensão muscular'] },
    { t: 'Massoterapia & Drenagem Linfática', img: 'assets/img/drenagem.webp', form: 'Massoterapia / Drenagem linfática',
      p: 'No centro da flor, os cuidados que completam o tratamento: massoterapia para soltar tensões e drenagem linfática para reduzir inchaço e favorecer a circulação.',
      f: ['Tensão muscular e estresse', 'Retenção de líquidos', 'Pós-operatório', 'Recuperação após treinos', 'Relaxamento profundo'] }
  ];
  const rot = $('#pflowerRot');
  const ppetals = $$('.ppetal');
  const center = $('.pcenter');
  const tabs = $$('.petals__tabs button');
  const media = $('.petals__media');
  const img = $('#ppImg');
  let current = -1, angle = 0, auto, userTouched = false;

  // pré-carrega imagens das especialidades
  SPECS.forEach(s => { const i = new Image(); i.src = s.img; });

  function setPetal(k, fromUser) {
    if (fromUser) { userTouched = true; clearInterval(auto); }
    if (k === current) return;
    if (k < 5) {
      const target = -72 * k;
      let diff = ((target - angle) % 360 + 540) % 360 - 180;
      angle += diff;
      rot.style.transform = `rotate(${angle}deg)`;
      ppetals.forEach((p, i) => {
        const t = $('text', p);
        t.style.transform = `rotate(${-(i * 72 + angle)}deg)`;
      });
    }
    ppetals.forEach(p => p.classList.toggle('is-on', +p.dataset.k === k));
    center.classList.toggle('is-on', k === 5);
    tabs.forEach(b => { const on = +b.dataset.k === k; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });

    const s = SPECS[k];
    media.classList.add('is-swap');
    setTimeout(() => {
      img.src = s.img; img.alt = s.t;
      media.classList.remove('is-swap');
    }, current === -1 ? 0 : 380);
    const body = $('.petals__body');
    body.classList.remove('petals__fade'); void body.offsetWidth; body.classList.add('petals__fade');
    $('#ppNum').textContent = String(k + 1).padStart(2, '0');
    $('#ppTitle').textContent = s.t;
    $('#ppText').textContent = s.p;
    $('#ppFor').innerHTML = s.f.map((x, i) => `<li style="animation-delay:${.15 + i * .07}s">${x}</li>`).join('');
    $('#ppCta').dataset.service = s.form;
    current = k;
  }
  window.setPetal = setPetal;
  [...ppetals, center].forEach(el => {
    const go = () => setPetal(+el.dataset.k, true);
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  tabs.forEach(b => b.addEventListener('click', () => setPetal(+b.dataset.k, true)));
  setPetal(0);
  // ciclo automático enquanto visível e sem interação
  const pio = new IntersectionObserver(([e]) => {
    clearInterval(auto);
    if (e.isIntersecting && !userTouched && !reduce) auto = setInterval(() => setPetal((current + 1) % 6), 5200);
  }, { threshold: .35 });
  pio.observe($('#especialidades'));

  /* ---------- primeira consulta: switch ---------- */
  const sw = $('.switch');
  const stepsEl = $('#steps');
  $$('button', sw).forEach(b => b.addEventListener('click', () => {
    const mode = b.dataset.mode;
    $$('button', sw).forEach(x => x.classList.toggle('is-on', x === b));
    sw.classList.toggle('is-right', mode === 'particular');
    stepsEl.classList.add('is-flip');
    setTimeout(() => {
      $$('[data-convenio]', stepsEl).forEach(el => el.textContent = el.dataset[mode]);
      stepsEl.classList.remove('is-flip');
    }, 350);
  }));

  /* ---------- convênios ---------- */
  const PLANS = ['AFEB BRASAL', 'AFFEGO', 'BACEN', 'CAEME – GO', 'CASEC (CODEVASF)', 'CASEMBRAPA (EMBRAPA)', 'CNTI', 'EMBRATEL', 'E-VIDA', 'FASCAL', 'FAPES (BNDES)', 'GAMA SAÚDE', 'GRAVIA', 'INAS GDF SAÚDE', 'LIFE EMPRESARIAL', 'NOTRE DAME', 'OMNIT SAÚDE', 'PF SAÚDE (Polícia Federal)', 'POSTAL SAÚDE (Correios)', 'PLAN ASSISTE PLAS JMU', 'PROASA', 'PRÓ-SAÚDE (Câmara dos Deputados)', 'PRÓ-SAÚDE (TJDFT)', 'PRÓ-SOCIAL (TRF)', 'REAL GRANDEZA', 'SAÚDE PETROBRAS', 'SERPRO', 'SIS SENADO', 'STF MED', 'TRT SAÚDE', 'TRE SAÚDE', 'UNAFISCO'];
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const list = $('#planList');
  list.innerHTML = PLANS.map(p => `<li data-n="${norm(p)}">${p}</li>`).join('');
  const items = $$('li', list);
  const result = $('#planResult');
  $('#planSearch').addEventListener('input', e => {
    const q = norm(e.target.value);
    let hits = 0;
    items.forEach(li => {
      const hit = q.length > 1 && li.dataset.n.includes(q);
      li.classList.toggle('is-hit', hit);
      li.classList.toggle('is-dim', q.length > 1 && !hit);
      if (hit) hits++;
    });
    result.classList.toggle('is-miss', q.length > 1 && !hits);
    if (q.length < 2) result.innerHTML = '&nbsp;';
    else if (hits) result.textContent = hits === 1 ? '✓ Atendemos o seu convênio.' : `✓ ${hits} convênios encontrados.`;
    else result.innerHTML = 'Não encontramos — mas atendemos particular. <a href="#" data-open-form>Fale com a recepção</a>.';
  });
  const sel = $('#convenioSelect');
  sel.insertAdjacentHTML('beforeend', PLANS.map(p => `<option>${p}</option>`).join('') + '<option>Outro convênio</option>');

  /* ---------- espaço: deck de fotos ---------- */
  const cards = $$('.card');
  let front = 0;
  const layout = () => {
    const n = cards.length, mobile = innerWidth < 760;
    const gap = mobile ? 34 : Math.min(innerWidth * 0.14, 190);
    cards.forEach((c, i) => {
      let off = i - front;
      if (off > n / 2) off -= n;
      if (off < -n / 2) off += n;
      const a = Math.abs(off);
      c.style.zIndex = 10 - a;
      c.style.transform = `translate(-50%,-50%) translateX(${off * gap}px) translateZ(${-a * 90}px) rotate(${off * (mobile ? 3 : 5)}deg)`;
      c.style.filter = a ? `brightness(${1 - a * .25}) saturate(${1 - a * .3})` : 'none';
      c.classList.toggle('is-front', a === 0);
    });
    $('#deckCount').textContent = `${String(front + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
  };
  const go = d => { front = (front + d + cards.length) % cards.length; layout(); };
  cards.forEach((c, i) => c.addEventListener('click', () => { if (i === front) go(1); else { front = i; layout(); } }));
  $('#deckPrev').addEventListener('click', () => go(-1));
  $('#deckNext').addEventListener('click', () => go(1));
  let sx = null;
  $('#deck').addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  $('#deck').addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    sx = null;
  });
  addEventListener('resize', layout);
  layout();

  /* ---------- equipe ---------- */
  const people = $$('.person');
  const openPerson = p => people.forEach(x => x.classList.toggle('is-open', x === p));
  people.forEach(p => { p.addEventListener('mouseenter', () => openPerson(p)); p.addEventListener('click', () => openPerson(p)); });
  openPerson(people[0]);

  /* ---------- relógio ao vivo ---------- */
  const C = 120, R = 104;
  const pt = (h, r = R) => { const a = h / 24 * Math.PI * 2; return [C + r * Math.sin(a), C - r * Math.cos(a)]; };
  const [x1, y1] = pt(7), [x2, y2] = pt(20);
  $('#dialArc').setAttribute('d', `M${x1} ${y1} A${R} ${R} 0 1 1 ${x2} ${y2}`);
  let ticks = '';
  for (let h = 0; h < 24; h++) {
    const major = h % 6 === 0;
    const [a1, b1] = pt(h, R - 12), [a2, b2] = pt(h, R - (major ? 22 : 17));
    ticks += `<line class="dial__tick${major ? ' major' : ''}" x1="${a1}" y1="${b1}" x2="${a2}" y2="${b2}"/>`;
  }
  [[0, '0h'], [7, '7h'], [12, '12h'], [20, '20h']].forEach(([h, l]) => { const [lx, ly] = pt(h, R + 15); ticks += `<text class="dial__lbl" x="${lx}" y="${ly}">${l}</text>`; });
  $('#dialTicks').innerHTML = ticks;

  const fmt = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false });
  const dayIdx = { dom: 0, seg: 1, ter: 2, qua: 3, qui: 4, sex: 5, 'sáb': 6, sab: 6 };
  const updateClock = () => {
    const parts = Object.fromEntries(fmt.formatToParts(new Date()).map(p => [p.type, p.value]));
    const h = +parts.hour % 24, m = +parts.minute;
    const wd = dayIdx[parts.weekday.replace('.', '').toLowerCase()] ?? new Date().getDay();
    $('#dialTime').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    $('#dialHand').style.transform = `rotate(${(h + m / 60) / 24 * 360}deg)`;
    const weekday = wd >= 1 && wd <= 5;
    const open = weekday && h >= 7 && h < 20;
    const st = $('#dialStatus');
    st.classList.toggle('is-open', open);
    if (open) st.textContent = 'Aberto agora · até 20h';
    else if (weekday && h < 7) st.textContent = 'Fechado · abrimos às 07h';
    else if (wd >= 1 && wd <= 4) st.textContent = 'Fechado · abrimos amanhã, 07h';
    else st.textContent = 'Fechado · abrimos segunda, 07h';
  };
  updateClock();
  setInterval(updateClock, 30000);

  /* =========================================================
     Formulário de qualificação → WhatsApp
     ========================================================= */
  const modal = $('#modal');
  const form = $('#leadForm');
  const fsteps = $$('.fstep', form);
  const nextBtn = $('#nextBtn');
  const prevBtn = $('#prevBtn');
  const err = $('#formError');
  const done = $('#done');
  const pfs = $$('.pf');
  const TOTAL = fsteps.length;
  let step = 0, lastFocus = null, waUrl = '';

  const showStep = i => {
    step = i;
    fsteps.forEach((f, k) => f.classList.toggle('is-active', k === i));
    $('#modalStep').textContent = `Etapa ${i + 1} de ${TOTAL}`;
    $('.form-nav').classList.toggle('has-prev', i > 0);
    $('span', nextBtn).textContent = i === TOTAL - 1 ? 'Enviar pelo WhatsApp' : 'Continuar';
    pfs.forEach((p, k) => p.classList.toggle('is-fill', k < i));
    $('#progressFlower').style.transform = `rotate(${i * 72}deg)`;
    err.textContent = '';
  };

  const openModal = (service) => {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('is-locked');
    if (!done.hidden) { /* mantém tela de sucesso */ }
    else if (service) {
      const r = $$('input[name="servico"]', form).find(x => x.value === service);
      if (r) { r.checked = true; showStep(1); }
    }
    setTimeout(() => $('.modal__close').focus(), 50);
  };
  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove('is-locked');
    lastFocus && lastFocus.focus && lastFocus.focus();
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open-form]');
    if (t) { e.preventDefault(); openModal(t.dataset.service); }
    if (e.target.closest('[data-close]')) closeModal();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  const val = n => (form.elements[n] && form.elements[n].value || '').trim();
  const radio = n => { const r = $(`input[name="${n}"]:checked`, form); return r ? r.value : ''; };

  // condicional convênio
  $$('input[name="pagamento"]', form).forEach(r => r.addEventListener('change', () => {
    $('#condConvenio').hidden = radio('pagamento') !== 'Convênio';
  }));

  // auto-avanço nas etapas de escolha única
  $$('input[name="servico"], input[name="momento"]', form).forEach(r => r.addEventListener('change', () => {
    setTimeout(() => { if (validate()) showStep(step + 1); }, 380);
  }));

  // máscara de telefone
  const tel = form.elements.telefone;
  tel.addEventListener('input', () => {
    let d = tel.value.replace(/\D/g, '').slice(0, 11);
    if (d.length > 6) tel.value = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    else if (d.length > 2) tel.value = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    else tel.value = d;
  });

  function validate() {
    let msg = '';
    if (step === 0 && !radio('servico')) msg = 'Escolha uma opção para continuar.';
    if (step === 1 && !radio('momento')) msg = 'Conte-nos qual é o seu momento.';
    if (step === 2) {
      if (!radio('pagamento')) msg = 'Escolha convênio ou particular.';
      else if (radio('pagamento') === 'Convênio' && !val('convenio')) msg = 'Selecione o seu convênio.';
      else if (radio('pagamento') === 'Convênio' && !radio('pedido')) msg = 'Informe se já tem pedido médico.';
    }
    if (step === 3) {
      if (!radio('periodo')) msg = 'Escolha o melhor período.';
      else if (val('nome').length < 2) msg = 'Digite seu nome.';
      else if (val('telefone').replace(/\D/g, '').length < 10) msg = 'Digite um WhatsApp válido com DDD.';
    }
    err.textContent = msg;
    return !msg;
  }

  nextBtn.addEventListener('click', () => {
    if (!validate()) return;
    if (step < TOTAL - 1) return showStep(step + 1);
    submit();
  });
  prevBtn.addEventListener('click', () => step > 0 && showStep(step - 1));
  form.addEventListener('submit', e => { e.preventDefault(); nextBtn.click(); });

  function submit() {
    const pag = radio('pagamento') === 'Convênio'
      ? `Convênio — ${val('convenio')} (pedido médico: ${radio('pedido')})`
      : 'Particular';
    const text =
`Olá! Vim pelo site da Clínica Thaís Azevedo e gostaria de agendar uma avaliação.

• Nome: ${val('nome')}
• Especialidade: ${radio('servico')}
• Momento: ${radio('momento')}
• Atendimento: ${pag}
• Melhor período: ${radio('periodo')}
• WhatsApp: ${val('telefone')}`;
    waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
    $('#waAgain').href = waUrl;
    $('#doneName').textContent = ', ' + val('nome').split(' ')[0];
    pfs.forEach(p => p.classList.add('is-fill'));
    $('#progressFlower').style.transform = 'rotate(360deg)';
    $('#modalStep').textContent = 'Concluído';
    $('#modalTitle').textContent = 'Pedido encaminhado';
    form.hidden = true;
    done.hidden = false;
    // recria a animação do check
    const chk = $('.done__check');
    chk.replaceWith(chk.cloneNode(true));
    window.open(waUrl, '_blank', 'noopener');
  }

  $('#redo').addEventListener('click', () => {
    form.reset();
    $('#condConvenio').hidden = true;
    done.hidden = true;
    form.hidden = false;
    $('#modalTitle').textContent = 'Vamos encontrar seu horário';
    showStep(0);
  });

  showStep(0);
})();
