// Level Breaker upload helpers for YouTube Studio (loaded with eval from the temp branch)
(() => {
  const RAW = 'https://raw.githubusercontent.com/pratikanalytics98-ctrl/first_dbt_project_/tmp-lb-upload3/';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  window.lbSleep = sleep;
  const dlg = () => document.querySelector('ytcp-uploads-dialog');
  const vis = e => e && e.offsetParent !== null;

  window.lbLoadMan = async () => { window.lbMan = await (await fetch(RAW + 'manifest.json', {cache: 'no-store'})).json(); return window.lbMan.length; };

  window.lbOpen = async () => {
    if (!location.href.includes('UCNNN_tWd1BT5AZgRmadZ0Ow')) return 'WRONG CHANNEL ' + location.href;
    const p0 = document.querySelector('ytcp-uploads-file-picker'); if (vis(p0)) return 'already';
    const btn = [...document.querySelectorAll('button')].find(b => vis(b) && b.getAttribute('aria-label') === 'Create');
    if (!btn) return 'no create button';
    btn.click(); await sleep(700);
    const it = [...document.querySelectorAll('tp-yt-paper-item, [role=menuitem], ytcp-ve')].find(e => vis(e) && /^\s*Upload videos\s*$/i.test(e.innerText));
    if (!it) return 'no upload item';
    it.click();
    for (let i = 0; i < 25; i++) { await sleep(300); if (vis(document.querySelector('ytcp-uploads-file-picker'))) return 'open'; }
    return 'timeout';
  };

  window.lbPut = async (ep, sha) => {
    const r = await fetch(RAW + ep + '.mp4', {cache: 'no-store'});
    const buf = await r.arrayBuffer();
    const h = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', buf))).map(b => b.toString(16).padStart(2, '0')).join('');
    if (h !== sha) return 'SHA MISMATCH ' + h;
    const f = new File([buf], ep + '.mp4', {type: 'video/mp4'});
    const inp = document.querySelector('input[name=Filedata]');
    if (!inp) return 'no input';
    const dt = new DataTransfer(); dt.items.add(f); inp.files = dt.files;
    inp.dispatchEvent(new Event('change', {bubbles: true}));
    return 'ok ' + buf.byteLength;
  };

  const setBox = (box, txt) => {
    box.focus();
    const sel = window.getSelection(); const rng = document.createRange(); rng.selectNodeContents(box); sel.removeAllRanges(); sel.addRange(rng);
    document.execCommand('insertText', false, txt);
    box.dispatchEvent(new Event('input', {bubbles: true}));
    return box.innerText;
  };

  const pick = async (triggerText, itemText) => {
    const trig = [...dlg().querySelectorAll('ytcp-form-select, #category')].find(x => x.innerText.replace(/\s+/g, ' ').includes(triggerText));
    if (!trig) return 'no trigger ' + triggerText;
    if (trig.innerText.includes(itemText)) return 'already ' + itemText;
    (trig.querySelector('ytcp-dropdown-trigger') || trig).click();
    await sleep(700);
    const items = [...document.querySelectorAll('tp-yt-paper-item, [role=option]')].filter(vis);
    const it = items.find(e => e.innerText.trim() === itemText) || items.find(e => e.innerText.trim().startsWith(itemText));
    if (!it) return 'no item ' + itemText;
    it.click(); await sleep(400);
    return 'ok';
  };

  const tags = async (list) => {
    const inp = dlg().querySelector('input[aria-label=Tags]');
    inp.focus();
    document.execCommand('insertText', false, list.join(',') + ',');
    inp.dispatchEvent(new Event('input', {bubbles: true}));
    await sleep(300);
    inp.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', keyCode: 13, bubbles: true}));
    await sleep(300);
    return dlg().querySelectorAll('ytcp-chip').length;
  };

  // upload + fill every field + go to Visibility + open the date picker with the date typed in
  window.lbDetails = async (ep) => {
    if (!window.lbMan) await window.lbLoadMan();
    const m = window.lbMan.find(x => x.ep === ep);
    if (!m) return 'no manifest entry';
    const o = await window.lbOpen(); if (o !== 'open' && o !== 'already') return 'open: ' + o;
    const put = await window.lbPut(ep, m.sha); if (!put.startsWith('ok')) return 'put: ' + put;
    let boxes = [];
    for (let i = 0; i < 40; i++) { await sleep(400); if (dlg() && /Daily upload limit reached/i.test(dlg().innerText)) return 'LIMIT'; boxes = dlg() ? [...dlg().querySelectorAll('#textbox')] : []; if (boxes.length >= 2) break; }
    await sleep(800); if (dlg() && /Daily upload limit reached/i.test(dlg().innerText)) return 'LIMIT';
    if (boxes.length < 2) return 'no details form';
    await sleep(600);
    setBox(boxes[0], m.title); await sleep(200);
    setBox(boxes[1], m.desc); await sleep(200);
    const d = dlg();
    d.querySelector('tp-yt-paper-radio-button[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]').click();
    d.querySelector('#toggle-button').click(); await sleep(1200);
    d.querySelector('tp-yt-paper-radio-button[name=VIDEO_PAID_PRODUCT_PLACEMENT_NO]').click();
    d.querySelector('tp-yt-paper-radio-button[name=VIDEO_HAS_ALTERED_CONTENT_NO]').click();
    const nt = await tags(m.tags);
    const r1 = await pick('Video language', 'English (United States)');
    const r2 = await pick('Category', 'Entertainment').then(x => x.startsWith('no trigger') ? pick('People & Blogs', 'Entertainment') : x);
    // verify
    const checked = [...d.querySelectorAll('tp-yt-paper-radio-button')].filter(r => r.getAttribute('aria-checked') === 'true').map(r => r.getAttribute('name'));
    const need = ['VIDEO_MADE_FOR_KIDS_NOT_MFK', 'VIDEO_PAID_PRODUCT_PLACEMENT_NO', 'VIDEO_HAS_ALTERED_CONTENT_NO'];
    const miss = need.filter(n => !checked.includes(n));
    const titleOk = boxes[0].innerText.trim() === m.title.trim();
    const sels = [...d.querySelectorAll('ytcp-form-select, #category')].map(x => x.innerText.replace(/\s+/g, ' '));
    const langOk = sels.some(s => s.includes('English (United States)'));
    const catOk = sels.some(s => s.includes('Entertainment'));
    if (miss.length || !titleOk || !langOk || !catOk || nt < m.tags.length) return `CHECK FAILED miss=${miss} title=${titleOk} lang=${langOk} cat=${catOk} tags=${nt}`;
    for (let i = 0; i < 3; i++) { d.querySelector('#next-button').click(); await sleep(1500); }
    const exp = d.querySelector('#second-container-expand-button'); exp.click(); await sleep(900);
    const sched = d.querySelector('ytcp-visibility-scheduler');
    sched.querySelector('#datepicker-trigger').click(); await sleep(800);
    const dp = [...document.querySelectorAll('ytcp-date-picker')].find(vis);
    const inp = dp.querySelector('input');
    inp.focus(); inp.select(); document.execCommand('insertText', false, m.date);
    inp.dispatchEvent(new Event('input', {bubbles: true}));
    return `ready ${ep} -> ${m.date} ${m.time} (tags ${nt}, ${r1}, ${r2})`;
  };

  // after the date/time were confirmed with the real keyboard: check them, schedule, read the confirmation, close it
  window.lbSchedule = async (ep) => {
    const m = window.lbMan.find(x => x.ep === ep);
    const d = dlg();
    const sched = d.querySelector('ytcp-visibility-scheduler');
    const dateTxt = sched.querySelector('#datepicker-trigger').innerText.trim();
    const timeInp = [...sched.querySelectorAll('input')].find(i => /AM|PM/.test(i.value));
    const timeTxt = timeInp ? timeInp.value.trim() : '?';
    const norm = s => s.replace(/\s+/g, ' ').replace(/ /g, ' ').trim();
    if (norm(dateTxt) !== norm(m.date) || norm(timeTxt) !== norm(m.time)) return `MISMATCH date=${dateTxt} time=${timeTxt} want ${m.date} ${m.time}`;
    const btn = d.querySelector('#done-button'); btn.click();
    let conf = null;
    for (let i = 0; i < 30; i++) { await sleep(500); conf = [...document.querySelectorAll('tp-yt-paper-dialog, ytcp-dialog')].find(x => vis(x) && /Video scheduled|Video processing|will be set to public on/i.test(x.innerText)); if (conf) break; }
    if (!conf) return 'no confirmation (maybe still processing): ' + d.innerText.replace(/\s+/g, ' ').slice(-200);
    const txt = conf.innerText.replace(/\s+/g, ' ');
    const link = (txt.match(/https:\/\/(youtube\.com\/shorts|youtu\.be)\/[\w-]+/) || [''])[0];
    const close = [...conf.querySelectorAll('ytcp-button, button')].find(b => /close/i.test(b.innerText));
    if (close) close.click();
    await sleep(800);
    return `${ep} SCHEDULED ${link} | ${txt.slice(0, 120)}`;
  };
  window.lbClose = async () => {
    const d = dlg(); if (!vis(d)) return 'no dialog';
    const x = d.querySelector('#close-button, ytcp-icon-button#close-button') || [...d.querySelectorAll('ytcp-icon-button, button')].find(b => /close/i.test(b.getAttribute('aria-label') || ''));
    if (x) { x.click(); await sleep(800); }
    const disc = [...document.querySelectorAll('ytcp-button, button')].find(b => vis(b) && /^\s*(Discard|Close)\s*$/i.test(b.innerText));
    if (disc) { disc.click(); await sleep(600); }
    return vis(dlg()) ? 'still open' : 'closed';
  };
  window.lbState = () => { const d = dlg(); if (!vis(d)) return 'none'; const sched = d.querySelector('ytcp-visibility-scheduler'); const t = sched ? [...sched.querySelectorAll('input')].map(i => i.value).join(' / ') : ''; return (sched ? sched.querySelector('#datepicker-trigger')?.innerText.trim() + ' | ' + t : '') + ' || ' + d.innerText.replace(/\s+/g, ' ').slice(0, 300); };
  return 'lb.js loaded';
})();
