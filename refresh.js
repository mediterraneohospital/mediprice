/* Shared presentation controls. Existing content and event handlers stay in place. */
(function () {
  'use strict';
  function init() {
    var header = document.querySelector('#app > header');
    if (!header || header.querySelector('.mp-navigation')) return;
    var page = document.documentElement.getAttribute('data-mp-page');
    var existingBrand = header.querySelector('.logo');
    if (!existingBrand) {
      var brand = document.createElement('a');
      brand.className = 'mp-brand';
      brand.href = 'index.html';
      brand.setAttribute('aria-label', 'MediPrice — Τιμοκατάλογος');
      brand.appendChild(document.createTextNode('Medi'));
      var suffix = document.createElement('span');
      suffix.textContent = 'Price';
      brand.appendChild(suffix);
      header.insertBefore(brand, header.firstChild);
      existingBrand = brand;
    }
    header.querySelectorAll('.back, #plafondLink, #katLink').forEach(function (link) {
      link.classList.add('mp-legacy-nav');
    });
    var nav = document.createElement('nav');
    nav.className = 'mp-navigation';
    nav.setAttribute('aria-label', 'Κύρια πλοήγηση MediPrice');
    [
      ['index.html', 'Τιμοκατάλογος', 'ti-list-details'],
      ['plafond.html', 'Πλαφόν', 'ti-file-invoice'],
      ['katigoriopoiisi.html', 'Κατηγοριοποίηση', 'ti-category']
    ].forEach(function (item) {
      var a = document.createElement('a');
      a.href = item[0];
      if (page === item[0]) a.setAttribute('aria-current', 'page');
      var icon = document.createElement('i');
      icon.className = 'ti ' + item[2];
      icon.setAttribute('aria-hidden', 'true');
      a.appendChild(icon);
      a.appendChild(document.createTextNode(item[1]));
      nav.appendChild(a);
    });
    existingBrand.insertAdjacentElement('afterend', nav);
    // The dedicated mobile shell already owns its search and navigation.
    var mobileShell = false;
    try { mobileShell = !!parent.MediMobileNavigation; } catch (error) {}
    if (mobileShell) {
      document.documentElement.classList.add('mp-mobile-shell');
    } else {
      var search = header.querySelector('.gsearch');
      var main = document.querySelector('#app > main');
      if (search && main) {
        var searchBar = document.createElement('div');
        searchBar.className = 'mp-search-bar';
        searchBar.appendChild(search);
        main.insertBefore(searchBar, main.firstChild);
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
/* Catalogue display only. Preserve the source rows and all editing controls. */
(function () {
  'use strict';
  if (document.documentElement.dataset.mpPage !== 'index.html') return;
  const app = document.getElementById('app');
  const bar = document.getElementById('editBar');
  if (!app || !bar || !CSS.supports('selector(:has(*))')) return;
  const style = document.createElement('style');
  style.textContent = `
  tr.mp-fares {display:none!important}
  #app.mp-reading {
    --mp-sky:var(--acc-bg); --mp-ink:var(--acc-txt);
    --mp-sea:var(--grn-bg); --mp-green:var(--grn-txt);
  }
  #app.mp-reading .proc-card {padding:12px 15px;gap:12px;border-radius:10px;margin-bottom:7px}
  #app.mp-reading .pc-desc {font-size:14px;line-height:1.5}
  #app.mp-reading .pc-aa {font-size:12px}
  #app.mp-reading .pc-chevron {order:10;margin-left:auto;transform:rotate(90deg);flex:none}
  #app.mp-reading .pc-chevron::before {font-family:initial}
  #app.mp-reading .proc-card.active .pc-chevron {transform:rotate(-90deg)}
  #app.mp-reading .proc-card.active {background:var(--mp-sky);border-color:var(--acc);border-radius:10px 10px 0 0;margin-bottom:0;color:var(--mp-ink)}
  #app.mp-reading .proc-card.active .pc-desc {font-weight:650;color:var(--mp-ink)}
  #app.mp-reading .card-detail:not(.mobile-full) {border-color:var(--acc);border-radius:0 0 10px 10px;box-shadow:0 4px 10px #142c4910}
  #app.mp-reading .dt-table {font-family:inherit;font-variant-numeric:tabular-nums}
  #app.mp-reading .dt-table tr.dt-price td {border:0;background:var(--s2);padding:10px}
  #app.mp-reading .dt-table tr.dt-price.idiot td {background:var(--mp-sky)}
  #app.mp-reading .dt-table tr.dt-price.eop td {background:var(--mp-sea)}
  #app.mp-reading .dt-table tr.dt-price td:first-child {border-radius:7px 0 0 7px}
  #app.mp-reading .dt-table tr.dt-price td:last-child {border-radius:0 7px 7px 0;font-weight:650;font-size:18px}
  #app.mp-reading .dt-table tr.dt-full .dt-val {font-size:13px;line-height:1.6}
  #app.mp-reading .dt-table tbody:has(>tr.mp-fares) {row-gap:4px}
  #app.mp-reading .dt-table tbody:has(>tr.mp-fares) >tr[data-mp-source] {display:none!important}
  #app.mp-reading .dt-table tbody>tr.mp-fares {display:grid!important;grid-column:1/-1;grid-template-columns:repeat(auto-fit,minmax(min(100%,255px),1fr));gap:12px;margin:6px 0}
  #app.mp-reading .dt-table tbody>tr.mp-fares>td {display:block;width:auto!important;min-width:0;border:0;background:var(--mp-sky);border-radius:9px;padding:13px 16px!important;text-align:left;color:var(--mp-ink);font:600 13px/1.4 Inter,"Segoe UI",sans-serif}
  #app.mp-reading .dt-table tbody>tr.mp-fares>td.mp-public {background:var(--mp-sea);color:var(--mp-green)}
  #app.mp-reading .mp-fares i {font-size:16px;vertical-align:-2px;margin-right:5px}
  #app.mp-reading .mp-values {display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);margin-top:8px}
  #app.mp-reading .mp-values>span {min-width:0;overflow-wrap:anywhere}
  #app.mp-reading .mp-values>span+span {padding-left:12px;border-left:1px solid var(--brd)}
  #app.mp-reading .mp-values small {display:block;color:var(--mut);font:500 12px/1.5 Inter,"Segoe UI",sans-serif}
  #app.mp-reading .mp-values b {display:block;font:680 21px/1.35 Inter,"Segoe UI",sans-serif;letter-spacing:-.4px;font-variant-numeric:tabular-nums}
  #app.mp-reading .mp-info i {font-size:15px;vertical-align:-2px;margin-right:5px}
  #app.mp-reading .mp-vat {font-size:12px;font-weight:500;display:inline-block;color:var(--mut);margin-left:10px}
  #app.mp-reading .dt-table tbody>tr.mp-info {grid-template-columns:auto minmax(0,1fr);align-items:center}
  #app.mp-reading .dt-table .mp-info td {border:0;text-align:left;padding:6px}
  #app.mp-reading .dt-table .mp-info.mp-date {justify-self:end}
  #app.mp-reading .dt-table .mp-info.mp-date td {color:var(--mut);font-weight:500;font-size:12px}
  #app.mp-reading .mp-values:has(>span:nth-child(3)) {grid-auto-flow:row;gap:4px}
  #app.mp-reading .mp-values:has(>span:nth-child(3)) span {display:flex;align-items:center;justify-content:space-between;border:0;padding:0;gap:4px}
  #app.mp-reading .mp-values:has(>span:nth-child(3)) b {font-size:17px}
  #app:not(.mp-reading) :is(.mp-vat,.mp-info i) {display:none}
  #app.mp-reading .dt-table .mp-info .dt-label {font-size:12.5px}
  #app.mp-reading .dt-table .mp-info .dt-val {font-weight:600}
  #app.mp-reading .dt-table .mp-empty {display:none}
  @media(max-width:600px){
    #app.mp-reading .proc-card {padding:11px 12px;gap:8px}
    #app.mp-reading .pc-desc {font-size:13px}
    #app.mp-reading .dt-table tbody>tr.mp-fares {grid-template-columns:1fr;gap:8px}
    #app.mp-reading .mp-values b {font-size:18px}
    #app.mp-reading .dt-table tr.dt-price td:last-child {font-size:16px}
  }`;
  document.head.append(style);
  const fields = new Map([['ΚΕΝ','hash'],['ΗΜ','bed'],['Νοσηλεία','bed'],['Extra','package'],['Ημ. αλλαγής','clock']]);
  function icon(name) {
    const i=document.createElement('i');
    i.className='ti ti-'+name;
    i.setAttribute('aria-hidden','true');
    return i;
  }
  function decorate(body) {
    if (body.querySelector(':scope > .mp-fares') || body.closest('.tavi-price-pair') ||
        body.querySelector('[contenteditable=true],.bulk-selectable,button,input,select')) return;
    const rows=Array.from(body.rows);
    const prices=rows.filter(r=>r.matches('.dt-price'));
    const groups=new Map();
    for(const row of prices) {
      const match=/^(Ιδιώτης|ΕΟΠΥΥ)(?: (.+))?$/.exec(row.cells[0]?.textContent.trim());
      if (!match || row.cells.length!==2 || !row.cells[1].matches('.dt-val') ||
          row.cells[1].children.length || row.hasAttribute('onclick') ||
          !/^[0-9.,\s]+€$/.test(row.cells[1].textContent.trim())) return;
      const payer=match[1], room=match[2]||'';
      if(!groups.has(payer))groups.set(payer,new Map());
      const g=groups.get(payer);
      if(g.has(room) || g.size>=3)return;
      g.set(room,row.cells[1].textContent.trim());
    }
    if(!prices.length || rows.indexOf(prices.at(-1))-rows.indexOf(prices[0])+1!==prices.length)return;
    const tr=document.createElement('tr');
    tr.className='mp-fares';tr.dataset.mpGroup='';
    const ortho=!!body.closest('#viewOrtho') && !!body.closest('.card-detail')?.previousElementSibling?.getAttribute('onclick')?.startsWith('toggleOrthoCard(');
    for(const [name,values] of groups){
      const td=tr.insertCell(),pub=name==='ΕΟΠΥΥ';
      if(pub)td.className='mp-public';
      td.append(icon(pub?'shield-check':'user'),name);
      const amounts=document.createElement('div');
      amounts.className='mp-values';
      for(const [room,value] of values){
        const column=document.createElement('span');
        if(room){
          const label=document.createElement('small');
          label.textContent=ortho?({'ΒΑ3':'ΒΑ3 · 3κλινο','ΒΑ':'ΒΑ · 2κλινο','Α':'Α · 1κλινο'}[room]||room):room;
          column.append(label);
        }
        const amount=document.createElement('b');
        amount.textContent=value.replace(/\s*€$/,' €');
        column.append(amount);amounts.append(column);
      }
      td.append(amounts);
    }
    prices[0].before(tr);
    prices.forEach(r=>r.dataset.mpSource='');
    for(const r of rows){
      const label=r.cells[0],key=label?.textContent.trim();
      if(fields.has(key)&&!label.children.length){
        r.classList.add('mp-info');if(key==='Ημ. αλλαγής')r.classList.add('mp-date');
        label.prepend(icon(fields.get(key)));
      }
      if(key==='Παρατηρήσεις' && r.cells.length===2 && !r.cells[1].children.length &&
         r.cells[1].textContent.trim()==='—')r.classList.add('mp-empty');
    }
    if(ortho){
      const vat=document.createElement('span');
      vat.className='mp-vat';
      vat.append(icon('receipt'),' Τιμές με ΦΠΑ');
      const last=rows.find(r=>r.cells[0]?.textContent.trim()==='ΗΜ');
      if(last && last.cells.length===2)last.cells[1].append(vat);
    }
  }
  function scan(node){
    if(node.nodeType!==1)return;
    if(node.matches('.card-detail .dt-table>tbody'))decorate(node);
    node.querySelectorAll('.card-detail .dt-table>tbody').forEach(decorate);
  }
  const observer=new MutationObserver(records=>{
    if(bar.style.display!=='none')return;
    for(const r of records)for(const n of r.addedNodes)scan(n);
  });
  function sync(){
    const read=bar.style.display==='none';
    app.classList.toggle('mp-reading',read);
    observer.disconnect();
    if(read){
      scan(app);
      observer.observe(app.querySelector('main'),{subtree:true,childList:true});
    }
  }
  new MutationObserver(sync).observe(bar,{attributes:true,attributeFilter:['style']});
  sync();
})();
