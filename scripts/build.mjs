// Dra. Carine Petry · build estatico v2
// Copia o site para out/ e enriquece cada pagina com: titulos com palavra-chave, JSON-LD (SEO/AEO),
// texto completo em <noscript> para buscadores de IA (GEO), imagens editoriais e o sistema de movimento.
// Regras: nunca usar travessao longo, nunca publicar valores. Cada pagina tem try/catch: o deploy nunca quebra.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'out');
const SITE = 'https://www.carinepetry.com.br';
const DIRS = ['index.html', '404.html', 'robots.txt', 'sitemap.xml', 'assets', 'sobre', 'consulta', 'contato', 'conteudo',
  'palestras', 'privacidade', 'termos', 'en', 'atendimento', 'bio'];

const CLD = 'https://res.cloudinary.com/dlzrfhwin/image/upload/';
const img = (id, w = 1800) => `${CLD}f_auto,q_auto,w_${w}/${id}`;
const IMG = {
  heroCond: { sam: 'v1797093106/site/hero-sam.png', sed: 'v1797093109/site/hero-sed.png', 'covid-longa': 'v1797093110/site/hero-covid-longa.png', 'medicina-do-sono': 'v1797093111/site/hero-sono.png' },
  heroTalks: 'v1797093122/site/hero-palestras.png',
  cat: { 'SAM': 'v1797093113/site/cat-sam.png', 'Covid Longa': 'v1797093115/site/cat-covid.png', 'SED': 'v1797093116/site/cat-sed.png',
    'Disautonomia': 'v1797093118/site/cat-disautonomia.png', 'Investigação Clínica': 'v1797093119/site/cat-investigacao.png', 'Medicina do Sono': 'v1797093120/site/cat-sono.png' },
  portrait: 'v1776164492/WhatsApp_Image_2026-03-12_at_12.24.28_ardzoc.jpg',
  logo: 'v1784824334/Logo_-_Header_Site_-_Carine_Petry_eqr3hz.png'
};

const log = (...a) => console.log('[build]', ...a);
const noDash = (s) => String(s ?? '').replace(/\s*\u2014\s*/g, ', ').replace(/\u2013/g, '-');
const esc = (s) => noDash(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PRICE = /R\$\s?\d|\d+\s?x\s?de\s?R|parcel/i;
const safe = (s) => (PRICE.test(s) ? '' : s);
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c').replace(/\u2014/g, ',')}</script>`;

// ---------- 1. Copia ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const d of DIRS) { const s = path.join(ROOT, d); if (fs.existsSync(s)) fs.cpSync(s, path.join(OUT, d), { recursive: true }); }
log('copiado');

// ---------- 2. Conteudo + titulos com palavra-chave ----------
let C = null;
try {
  const src = fs.readFileSync(path.join(OUT, 'assets/cp-content.js'), 'utf8');
  const w = {}; new Function('window', src)(w); C = w.CP_CONTENT;
} catch (e) { log('cp-content nao carregou', e.message); }

const HEAD = {
  pt: {
    land: {
      sam: { h1: 'Síndrome de Ativação de Mastócitos: quando a reação atravessa vários sistemas ao mesmo tempo.', summaryTitle: 'O que é a Síndrome de Ativação de Mastócitos (SAM)', whenTitle: 'Quando investigar a SAM', evidenceTitle: 'Critérios diagnósticos da SAM', limitsTitle: 'Critérios e limitações da investigação da SAM' },
      sed: { h1: 'Síndrome de Ehlers-Danlos e hipermobilidade: sintomas que pedem avaliação estruturada.', summaryTitle: 'O que é a Síndrome de Ehlers-Danlos (SED)', whenTitle: 'Quando investigar hipermobilidade e Ehlers-Danlos', evidenceTitle: 'Como a SED e a hipermobilidade são avaliadas', limitsTitle: 'Critérios e limitações da avaliação da SED' },
      'covid-longa': { h1: 'Covid longa: sintomas que permanecem meses após a infecção têm mecanismos investigáveis.', summaryTitle: 'O que é a Covid longa', whenTitle: 'Quando investigar a Covid longa', evidenceTitle: 'O que a literatura investiga na Covid longa', limitsTitle: 'Critérios e limitações da investigação da Covid longa' },
      'medicina-do-sono': { h1: 'Medicina do Sono: o sono é um eixo estrutural, não um detalhe do quadro.', summaryTitle: 'O que a Medicina do Sono avalia', whenTitle: 'Quando investigar o sono', evidenceTitle: 'Como o sono é avaliado', limitsTitle: 'Critérios e limitações da avaliação do sono' }
    },
    dict: {
      manifesto: 'Sintomas em vários sistemas merecem ser compreendidos em conjunto.',
      method: 'Como a investigação clínica de casos complexos é conduzida.',
      areasHome: 'Condições investigadas: SAM, Ehlers-Danlos, Covid longa e sono.',
      articles: 'Artigos sobre SAM, disautonomia, hipermobilidade e sono.',
      faqHome: 'Perguntas frequentes sobre a consulta com a Dra. Carine Petry.',
      contact: 'Agende sua consulta com a Dra. Carine Petry.',
      conditions: 'Condições abordadas na investigação clínica.',
      talks: 'Palestras e aulas sobre ativação mastocitária, sono e doenças crônicas complexas.'
    },
    sobreH1: 'Dra. Carine Petry: uma prática construída sobre método, escuta e responsabilidade clínica.'
  },
  en: {
    land: {
      sam: { h1: 'Mast Cell Activation Syndrome: when the reaction crosses several systems at once.', summaryTitle: 'What Mast Cell Activation Syndrome (MCAS) is', whenTitle: 'When to investigate MCAS', evidenceTitle: 'MCAS diagnostic criteria', limitsTitle: 'Criteria and limits of the MCAS investigation' },
      sed: { h1: 'Ehlers-Danlos syndrome and hypermobility: symptoms that call for structured assessment.', summaryTitle: 'What Ehlers-Danlos syndrome (EDS) is', whenTitle: 'When to investigate hypermobility and EDS', evidenceTitle: 'How EDS and hypermobility are assessed', limitsTitle: 'Criteria and limits of the EDS assessment' },
      'covid-longa': { h1: 'Long Covid: symptoms persisting months after infection have investigable mechanisms.', summaryTitle: 'What Long Covid is', whenTitle: 'When to investigate Long Covid', evidenceTitle: 'What the literature investigates in Long Covid', limitsTitle: 'Criteria and limits of the Long Covid investigation' },
      'medicina-do-sono': { h1: 'Sleep medicine: sleep is a structural axis, not a detail of the picture.', summaryTitle: 'What sleep medicine assesses', whenTitle: 'When to investigate sleep', evidenceTitle: 'How sleep is assessed', limitsTitle: 'Criteria and limits of the sleep assessment' }
    },
    dict: {
      manifesto: 'Symptoms across several systems deserve to be understood together.',
      method: 'How the clinical investigation of complex cases is conducted.',
      areasHome: 'Conditions investigated: MCAS, Ehlers-Danlos, Long Covid and sleep.',
      articles: 'Articles on MCAS, dysautonomia, hypermobility and sleep.',
      faqHome: 'Frequently asked questions about a consultation with Dr. Carine Petry.',
      contact: 'Book your consultation with Dr. Carine Petry.',
      conditions: 'Conditions addressed in the clinical investigation.',
      talks: 'Talks and lectures on mast cell activation, sleep and complex chronic disease.'
    },
    sobreH1: 'Dr. Carine Petry: a practice built on method, listening and clinical responsibility.'
  }
};

if (C) {
  try {
    for (const lang of ['pt', 'en']) {
      const H = HEAD[lang], L = C[lang];
      for (const [slug, h] of Object.entries(H.land)) if (L.landing?.[slug]) Object.assign(L.landing[slug], h);
      for (const [k, t] of Object.entries(H.dict)) if (L.dict?.[k]) L.dict[k].title = t;
      if (L.sobre) L.sobre.h1 = H.sobreH1;
    }
    fs.writeFileSync(path.join(OUT, 'assets/cp-content.js'), 'window.CP_CONTENT=' + JSON.stringify(C) + ';\n');
    log('titulos atualizados');
  } catch (e) { log('falha ao atualizar titulos', e.message); }
}

// ---------- utilidades de conteudo ----------
function parsePost(raw) {
  const m = String(raw).match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { body: String(raw) };
  const fm = m[1], body = m[2];
  const get = (k) => { const r = fm.match(new RegExp('^' + k + ':\\s*"(.*)"\\s*$', 'm')); return r ? r[1].replace(/\\"/g, '"') : ''; };
  const faq = []; const re = /-\s*q:\s*"([\s\S]*?)"\s*\n\s*a:\s*"([\s\S]*?)"\s*(?=\n\s*-\s*q:|\n[a-z]|$)/g; let f;
  while ((f = re.exec(fm))) faq.push({ q: f[1], a: f[2] });
  const kw = (fm.match(/^keywords:\s*\[(.*)\]/m) || [, ''])[1].split(',').map((s) => s.trim().replace(/^"|"$/g, '')).filter(Boolean);
  return { title: get('title'), description: get('description'), date: get('date'), category: get('category'), keywords: kw, faq, body };
}
function md2html(md) {
  const lines = String(md).split('\n'); let html = '', list = null;
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2">$1</a>');
  const close = () => { if (list) { html += `</${list}>`; list = null; } };
  for (const ln of lines) {
    const t = ln.trim();
    if (!t) { close(); continue; }
    let m;
    if ((m = t.match(/^(#{2,4})\s+(.*)/))) { close(); const n = m[1].length; html += `<h${n}>${inline(m[2])}</h${n}>`; }
    else if ((m = t.match(/^[-*]\s+(.*)/))) { if (list !== 'ul') { close(); html += '<ul>'; list = 'ul'; } html += `<li>${inline(m[1])}</li>`; }
    else if ((m = t.match(/^\d+\.\s+(.*)/))) { if (list !== 'ol') { close(); html += '<ol>'; list = 'ol'; } html += `<li>${inline(m[1])}</li>`; }
    else if ((m = t.match(/^>\s?(.*)/))) { close(); html += `<blockquote>${inline(m[1])}</blockquote>`; }
    else { close(); html += `<p>${inline(t)}</p>`; }
  }
  close(); return html;
}
const faqLd = (items, url) => items?.length ? ({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: items.map((f) => ({ '@type': 'Question', name: noDash(f.q), acceptedAnswer: { '@type': 'Answer', text: noDash(f.a) } })) }) : null;
const faqHtml = (items, title) => items?.length ? `<section><h2>${esc(title)}</h2>${items.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}</section>` : '';
const crumbs = (list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url })) });

const PHYS_ID = SITE + '/#medica';
function physician(lang) {
  const en = lang === 'en';
  return {
    '@type': ['Physician', 'Person'], '@id': PHYS_ID,
    name: en ? 'Dr. Carine Petry' : 'Dra. Carine Petry', alternateName: ['Carine Petry', 'Dra. Carine Petry', 'Dr. Carine Petry'],
    url: SITE + '/', image: img(IMG.portrait, 1200),
    jobTitle: en ? 'Physician, clinical investigation of complex multisystem conditions' : 'Médica, investigação clínica de quadros multissistêmicos complexos',
    description: en
      ? 'Physician in Brasília, Brazil, dedicated to the clinical investigation of complex multisystem conditions: Mast Cell Activation Syndrome, histamine intolerance, Ehlers-Danlos syndrome and hypermobility, dysautonomia and POTS, Long Covid and sleep. Board certified in Pediatrics and Otorhinolaryngology, practice area in Sleep Medicine. In-person and online care, in Portuguese and English.'
      : 'Médica em Brasília dedicada à investigação clínica de quadros multissistêmicos complexos: Síndrome de Ativação de Mastócitos, intolerância à histamina, Síndrome de Ehlers-Danlos e hipermobilidade, disautonomia e POTS, Covid longa e sono. Títulos de especialista em Pediatria e Otorrinolaringologia, área de atuação em Medicina do Sono. Atendimento presencial e online, em português e inglês.',
    medicalSpecialty: ['Otolaryngologic', 'Pediatric'],
    knowsAbout: ['Síndrome de Ativação de Mastócitos', 'Mast Cell Activation Syndrome', 'MCAS', 'Intolerância à histamina', 'Síndrome de Ehlers-Danlos', 'Hipermobilidade articular',
      'Disautonomia', 'POTS', 'Síndrome da taquicardia postural ortostática', 'Covid longa', 'Long Covid', 'Medicina do Sono', 'Apneia do sono', 'Infecções crônicas',
      'Doença de Lyme', 'Disbiose intestinal', 'SIFO', 'Névoa mental', 'Longevidade saudável'],
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Pontifícia Universidade Católica do Rio Grande do Sul (PUCRS)' },
    hasCredential: [
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'Registro profissional', name: 'CRM-DF 15342', recognizedBy: { '@type': 'Organization', name: 'Conselho Regional de Medicina do Distrito Federal' } },
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'Registro de Qualificação de Especialista', name: 'RQE 16243' },
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'Registro de Qualificação de Especialista', name: 'RQE 12865' },
      { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: en ? 'Master’s degree, PUCRS' : 'Mestrado, PUCRS' }
    ],
    knowsLanguage: ['pt-BR', 'en'],
    worksFor: { '@id': SITE + '/#consultorio' },
    sameAs: ['https://www.instagram.com/dracarine.petry/']
  };
}
function clinic(lang) {
  return {
    '@type': 'MedicalClinic', '@id': SITE + '/#consultorio', name: lang === 'en' ? 'Dr. Carine Petry, medical office' : 'Consultório Dra. Carine Petry',
    url: SITE + '/', image: img(IMG.portrait, 1200), telephone: '+55-61-3263-7721',
    address: { '@type': 'PostalAddress', streetAddress: 'SGAS 610/611, Via L2 Sul, Centro Médico Lucio Costa, Bloco I / T-56', addressLocality: 'Brasília', addressRegion: 'DF', postalCode: '70200-700', addressCountry: 'BR' },
    areaServed: ['Brasília', 'Brasil', 'Online'], availableLanguage: ['Portuguese', 'English'], isAcceptingNewPatients: true,
    medicalSpecialty: ['Otolaryngologic', 'Pediatric'], founder: { '@id': PHYS_ID },
    contactPoint: { '@type': 'ContactPoint', contactType: 'appointments', url: 'https://wa.me/5561992721947', availableLanguage: ['Portuguese', 'English'] }
  };
}
const website = () => ({ '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: 'Dra. Carine Petry', inLanguage: ['pt-BR', 'en'], publisher: { '@id': PHYS_ID } });

// ---------- 3. Paginas ----------
function walk(dir, acc = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, acc); else if (f.name === 'index.html' || f.name === '404.html') acc.push(p);
  }
  return acc;
}

const llms = { pt: [], en: [] }; const full = [];
let ok = 0, fail = 0;

for (const file of walk(OUT)) {
  const rel = '/' + path.relative(OUT, file).replace(/\\/g, '/').replace(/index\.html$/, '');
  if (rel.startsWith('/assets/')) continue;
  try {
    let h = fs.readFileSync(file, 'utf8');
    const lang = rel.startsWith('/en/') ? 'en' : 'pt';
    const en = lang === 'en';
    const r = rel.replace(/^\/en\//, '/');
    const url = SITE + rel;
    const L = C?.[lang];
    const T = L?.dict;
    const isBio = r.startsWith('/bio/'), isCare = r.startsWith('/atendimento/');
    const graph = []; let ns = '';
    const home = [en ? 'Home' : 'Início', SITE + (en ? '/en/' : '/')];

    // dominio canonico com www
    h = h.replace(/https:\/\/carinepetry\.com\.br/g, SITE);

    const title = (h.match(/<title>([^<]*)<\/title>/) || [, ''])[1];
    const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1];

    if (r === '/' && T) {
      h = h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '');
      graph.push(website(), physician(lang), clinic(lang), { '@type': 'WebPage', '@id': url + '#pagina', url, name: title, description: desc, inLanguage: en ? 'en' : 'pt-BR', about: { '@id': PHYS_ID }, isPartOf: { '@id': SITE + '/#site' } });
      const fq = faqLd(T.faqHome?.items, url); if (fq) graph.push(fq);
      ns += `<h1>${esc(T.hero.title)}</h1><p>${esc(T.hero.lead)}</p><p>${esc(T.hero.credentials)}</p>`;
      ns += `<h2>${esc(T.manifesto.title)}</h2>${(T.manifesto.body || []).map((p) => `<p>${esc(p)}</p>`).join('')}`;
      ns += `<h2>${esc(T.areasHome.title)}</h2><p>${esc(T.areasHome.lead)}</p><ul>${(T.areasHome.items || []).map((i) => `<li><strong>${esc(i.t)}</strong>${i.d ? ': ' + esc(i.d) : ''}</li>`).join('')}</ul>`;
      ns += `<h2>${esc(T.method.title)}</h2><p>${esc(T.method.lead)}</p><ol>${(T.method.steps || []).map((s) => `<li><strong>${esc(s.t)}</strong>: ${esc(s.d)}</li>`).join('')}</ol>`;
      ns += `<h2>${esc(T.profile.title)}</h2>${(T.profile.body || []).map((p) => `<p>${esc(p)}</p>`).join('')}`;
      ns += faqHtml(T.faqHome?.items, T.faqHome.title);
    } else if (/^\/consulta\/condicoes\/[^/]+\/$/.test(r) && L) {
      const slug = r.split('/')[3]; const c = L.landing?.[slug];
      if (c) {
        graph.push(physician(lang), {
          '@type': 'MedicalWebPage', '@id': url + '#pagina', url, name: title, description: desc, inLanguage: en ? 'en' : 'pt-BR',
          lastReviewed: '2026-12-12', reviewedBy: { '@id': PHYS_ID }, author: { '@id': PHYS_ID }, audience: { '@type': 'PeopleAudience', audienceType: en ? 'Patients' : 'Pacientes' },
          keywords: (c.keywords || []).join(', '),
          about: { '@type': 'MedicalCondition', name: c.condition, description: noDash(c.summary),
            signOrSymptom: (c.systems || []).flatMap((s) => s.items).slice(0, 20).map((n) => ({ '@type': 'MedicalSignOrSymptom', name: noDash(n) })) },
          primaryImageOfPage: IMG.heroCond[slug] ? img(IMG.heroCond[slug], 1600) : undefined
        });
        const fq = faqLd(c.faq, url); if (fq) graph.push(fq);
        graph.push(crumbs([home, [T?.nav?.consult || (en ? 'Consultation' : 'Consulta'), SITE + (en ? '/en' : '') + '/consulta/'], [T?.nav?.areas || 'Áreas', SITE + (en ? '/en' : '') + '/consulta/condicoes/'], [c.condition, url]]));
        ns += `<h1>${esc(c.h1)}</h1><p>${esc(c.sub)}</p><h2>${esc(c.summaryTitle)}</h2><p>${esc(c.summary)}</p>`;
        ns += (c.systems || []).map((s) => `<h3>${esc(s.name)}</h3><ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`).join('');
        ns += `<h2>${esc(c.whenTitle)}</h2><ul>${(c.when || []).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
        ns += `<h2>${esc(c.evidenceTitle)}</h2><p>${esc(c.evidenceLead)}</p><ul>${(c.evidence || []).map((e) => `<li><strong>${esc(e.t)}</strong>: ${esc(e.d)}</li>`).join('')}</ul>`;
        if (Array.isArray(c.limits)) ns += `<h2>${esc(c.limitsTitle)}</h2>${c.limits.map((p) => `<p>${esc(typeof p === 'string' ? p : (p.t || '') + ' ' + (p.d || ''))}</p>`).join('')}`;
        else if (c.limits) ns += `<h2>${esc(c.limitsTitle)}</h2><p>${esc(c.limits)}</p>`;
        ns += faqHtml(c.faq, en ? 'Frequently asked questions' : 'Perguntas frequentes');
        llms[lang].push(`- [${c.condition}](${url}): ${noDash(c.metaDesc || desc)}`);
        // imagem do hero
        if (IMG.heroCond[slug]) h = h.replace(/(<section data-hero-dark=""[^>]*>)/, `$1\n<div class="mv-hero-art" aria-hidden="true"><img src="${img(IMG.heroCond[slug], 1800)}" alt="" fetchpriority="high" decoding="async" width="1344" height="752"></div>`);
      }
    } else if (/^\/conteudo\/[^/]+\/$/.test(r) && L) {
      const slug = r.split('/')[2];
      const raw = L.posts?.[slug]; const ptRaw = C.pt.posts?.[slug];
      if (raw) {
        const p = parsePost(raw); const cat = parsePost(ptRaw || raw).category; const cover = IMG.cat[cat];
        const fq = faqLd(p.faq, url); if (fq) graph.push(fq);
        graph.push(crumbs([home, [T?.nav?.content || (en ? 'Content' : 'Conteúdo'), SITE + (en ? '/en' : '') + '/conteudo/'], [p.title, url]]));
        if (cover) {
          h = h.replace(/("image":")[^"]*(")/, `$1${img(cover, 1600)}$2`);
          h = h.replace(/("author":\{"@type":"Person","name":"[^"]*","url":"[^"]*")\}/, `$1,"@id":"${PHYS_ID}","alumniOf":"PUCRS"}`);
          h = h.replace(/<div style="max-width:880px;margin:0 auto;padding:0 clamp\(20px,4vw,48px\)">\s*<div style="aspect-ratio:16\/9[\s\S]*?<\/span>\s*<\/div>\s*<\/div>/, '');
          const fig = `<div class="mv-cover"><figure><img src="${img(cover, 1600)}" alt="${esc(p.title)}" decoding="async" width="1344" height="752"></figure></div>\n`;
          if (h.includes('data-screen-label="02 Artigo, corpo"')) h = h.replace(/(<div data-screen-label="02 Artigo, corpo")/, fig + '$1');
          h = h.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${img(cover, 1200)}$2`);
        }
        ns += `<article><h1>${esc(p.title)}</h1><p>${esc(p.description)}</p><p>${en ? 'By Dr. Carine Petry, CRM-DF 15342' : 'Por Dra. Carine Petry, CRM-DF 15342'}${p.date ? ' · ' + esc(p.date) : ''}</p>${md2html(p.body)}${faqHtml(p.faq, en ? 'Frequently asked questions' : 'Perguntas frequentes')}</article>`;
        llms[lang].push(`- [${noDash(p.title)}](${url}): ${noDash(p.description)}`);
      }
    } else if (r === '/sobre/' && L?.sobre) {
      const s = L.sobre;
      graph.push(physician(lang), { '@type': 'ProfilePage', '@id': url + '#pagina', url, name: title, description: desc, mainEntity: { '@id': PHYS_ID }, inLanguage: en ? 'en' : 'pt-BR' });
      graph.push(crumbs([home, [T?.nav?.about || (en ? 'About' : 'Sobre'), url]]));
      ns += `<h1>${esc(s.h1)}</h1><p>${esc(s.lead)}</p><h2>${esc(s.bioTitle)}</h2>${(Array.isArray(s.bio) ? s.bio : [s.bio]).map((p) => `<p>${esc(p)}</p>`).join('')}`;
      ns += `<h2>${esc(s.formationTitle)}</h2><ul>${(s.formation || []).map((f) => `<li>${esc(f.when)}: ${esc(f.what)}, ${esc(f.where)}</li>`).join('')}</ul>`;
      if (Array.isArray(s.principles)) ns += `<h2>${esc(s.principlesTitle)}</h2><ul>${s.principles.map((p) => `<li>${esc(typeof p === 'string' ? p : (p.t || '') + (p.d ? ': ' + p.d : ''))}</li>`).join('')}</ul>`;
    } else if (r === '/palestras/' && T?.talks) {
      const t = T.talks;
      graph.push(physician(lang), crumbs([home, [T.nav?.talks || (en ? 'Talks' : 'Palestras'), url]]));
      graph.push({ '@type': 'ItemList', '@id': url + '#palestras', name: t.themesTitle, itemListElement: (t.themes || []).map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: noDash(x.t), description: noDash(x.d) })) });
      ns += `<h1>${esc(t.title)}</h1><p>${esc(t.lead)}</p><h2>${esc(t.themesTitle)}</h2><ul>${(t.themes || []).map((x) => `<li><strong>${esc(x.t)}</strong>: ${esc(x.d)}</li>`).join('')}</ul>`;
      h = h.replace(/(<section data-hero-dark=""[^>]*>)/, `$1\n<div class="mv-hero-art" aria-hidden="true"><img src="${img(IMG.heroTalks, 2000)}" alt="" fetchpriority="high" decoding="async" width="1344" height="576"></div>`);
    } else if (isCare) {
      const m = h.match(/const T = (\{[\s\S]*?\});\s*\n/);
      if (m) {
        const A = JSON.parse(m[1])[lang];
        graph.push(physician(lang), clinic(lang), crumbs([home, [A.kicker, url]]));
        graph.push({ '@type': 'HowTo', '@id': url + '#etapas', name: noDash(A.stepsT), description: noDash(A.lead), step: (A.steps || []).map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: noDash(s.t), text: noDash(s.d) })) });
        const fq = faqLd(A.faq, url); if (fq) graph.push(fq);
        ns += `<h1>${esc(A.title + ' ' + A.titleEm)}</h1><p>${esc(A.lead)}</p><h2>${esc(A.stepsT)}</h2><ol>${(A.steps || []).map((s) => `<li><strong>${esc(s.t)}</strong>: ${esc(s.d)}</li>`).join('')}</ol>${faqHtml(A.faq, A.faqT)}`;
        llms[lang].push(`- [${noDash(A.kicker)}](${url}): ${noDash(A.lead)}`);
      }
    } else if ((r === '/consulta/' || r === '/contato/' || r === '/conteudo/' || r === '/consulta/condicoes/' || r === '/consulta/areas/') && T) {
      const nm = (title.split('|')[0] || '').trim();
      graph.push(crumbs([home, [nm, url]]));
      if (r === '/consulta/' && T.method) { ns += `<h1>${esc(nm)}</h1><p>${esc(T.method.lead)}</p><ol>${(T.method.steps || []).map((s) => `<li><strong>${esc(s.t)}</strong>: ${esc(s.d)}</li>`).join('')}</ol>`; const fq = faqLd(T.faqHome?.items, url); if (fq) graph.push(fq); ns += faqHtml(T.faqHome?.items, T.faqHome.title); }
      else if (r === '/contato/') { ns += `<h1>${esc(T.contact?.title || nm)}</h1><p>${esc(T.contact?.lead || '')}</p><p>${esc(T.clinic?.lead || '')}</p><p>WhatsApp: <a href="https://wa.me/5561992721947">+55 61 99272-1947</a></p>`; graph.push(clinic(lang)); }
      else if (r === '/conteudo/' && L.posts) { ns += `<h1>${esc(nm)}</h1><ul>${Object.keys(L.posts).map((s) => { const p = parsePost(L.posts[s]); return `<li><a href="${SITE}${en ? '/en' : ''}/conteudo/${s}/">${esc(p.title)}</a>: ${esc(p.description)}</li>`; }).join('')}</ul>`; }
      else if (L.landing) { ns += `<h1>${esc(nm)}</h1><ul>${Object.values(L.landing).map((c) => `<li><a href="${SITE}${en ? '/en' : ''}/consulta/condicoes/${c.slug}/">${esc(c.condition)}</a>: ${esc(c.metaDesc)}</li>`).join('')}</ul>`; }
    }

    // injecoes
    let headAdd = '';
    if (!isBio && !isCare) headAdd += `<link rel="preconnect" href="https://res.cloudinary.com" crossorigin>\n<link rel="stylesheet" href="/assets/motion.css">\n<script src="/assets/motion.js" defer></script>\n`;
    if (graph.length) headAdd += ld({ '@context': 'https://schema.org', '@graph': graph.filter(Boolean) }) + '\n';
    if (headAdd) h = h.replace('</head>', headAdd + '</head>');
    if (ns && !h.includes('id="cp-texto"')) {
      ns = safe(ns);
      h = h.replace(/<body([^>]*)>/, `<body$1>\n<noscript><div id="cp-texto" style="max-width:760px;margin:96px auto;padding:0 24px;font-family:Georgia,serif;line-height:1.6;color:#241021">${ns}</div></noscript>`);
      full.push(`\n\n# ${noDash(title)}\nURL: ${url}\n\n` + ns.replace(/<h1>/g, '\n# ').replace(/<h2>/g, '\n\n## ').replace(/<h3>/g, '\n\n### ').replace(/<li>/g, '\n- ').replace(/<p>/g, '\n\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'));
    }
    h = h.replace(/\u2014/g, ',');
    fs.writeFileSync(file, h); ok++;
  } catch (e) { fail++; log('pagina com erro (mantida original)', rel, e.message); }
}
log(`paginas: ${ok} ok, ${fail} com erro`);

// ---------- 4. llms.txt, robots, sitemap ----------
try {
  const intro = `# Dra. Carine Petry

> Médica em Brasília (CRM-DF 15342, RQE 16243, RQE 12865) dedicada à investigação clínica de quadros multissistêmicos complexos: Síndrome de Ativação de Mastócitos (SAM/MCAS), intolerância à histamina, Síndrome de Ehlers-Danlos e hipermobilidade, disautonomia e POTS, Covid longa, infecções crônicas, disbiose e sono. Formada pela PUCRS, títulos de especialista em Pediatria e Otorrinolaringologia, área de atuação em Medicina do Sono, mestrado pela PUCRS e pós-graduação em Longevidade Saudável. Atendimento particular, presencial em Brasília ou online, em português ou inglês. Primeira consulta de cerca de 1h30.

Physician in Brasília, Brazil, focused on Mast Cell Activation Syndrome, histamine intolerance, Ehlers-Danlos syndrome, dysautonomia/POTS, Long Covid and sleep. Online consultations available in English.

## Páginas principais
- [Início](${SITE}/): visão geral da prática clínica
- [Sobre a Dra. Carine Petry](${SITE}/sobre/): história, formação e registros
- [A consulta](${SITE}/consulta/): como a investigação é conduzida
- [Como funciona o atendimento](${SITE}/atendimento/): etapas do acompanhamento de três meses
- [Palestras](${SITE}/palestras/): histórico de palestras e aulas
- [Contato](${SITE}/contato/): agendamento pelo WhatsApp +55 61 99272-1947

## Condições e atendimento (PT)
${llms.pt.join('\n')}

## English
${llms.en.join('\n')}

## Texto completo
- [llms-full.txt](${SITE}/llms-full.txt)
`;
  fs.writeFileSync(path.join(OUT, 'llms.txt'), noDash(intro));
  fs.writeFileSync(path.join(OUT, 'llms-full.txt'), noDash(intro + '\n\n---' + full.join('\n\n---')));
  const bots = ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'CCBot', 'meta-externalagent', 'DuckAssistBot'];
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\n${bots.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n')}\n\nSitemap: ${SITE}/sitemap.xml\n# Resumo para assistentes de IA: ${SITE}/llms.txt\n`);
  const sm = path.join(OUT, 'sitemap.xml');
  if (fs.existsSync(sm)) fs.writeFileSync(sm, fs.readFileSync(sm, 'utf8').replace(/https:\/\/carinepetry\.com\.br/g, SITE).replace(/<lastmod>[^<]*<\/lastmod>/g, '<lastmod>2026-12-12</lastmod>'));
  log('llms.txt, robots.txt e sitemap prontos');
} catch (e) { log('falha nos arquivos de indexacao', e.message); }
log('fim');
