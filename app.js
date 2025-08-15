let MAP, ALL=[], CURRENT=[], MARKERS=[];
let FILTERS = {comune:new Set(), cibo:new Set(), drink:new Set(), location:new Set(), servizi:new Set(), prezzo:new Set()};

document.addEventListener('DOMContentLoaded', async ()=>{
  MAP = L.map('map',{ zoomControl:true }).setView([45.853,9.39], 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'}).addTo(MAP);

  ALL = await fetch(DATA_URL).then(r=>r.json());
  CURRENT = [...ALL];
  buildFilterChips();
  plotMarkers(CURRENT);
  fitAll();

  document.getElementById('openFilters').onclick = ()=>openFilters(true);
  document.getElementById('closeFilters').onclick = ()=>openFilters(false);
  document.getElementById('collapseFilters').onclick = ()=>openFilters(false);
  document.getElementById('applyFilters').onclick = ()=>{applyFilters(); openFilters(false);};
  document.getElementById('clearFilters').onclick = clearFilters;
  document.getElementById('fitButton').onclick = fitAll;
  document.getElementById('shareBtn').onclick = shareLink;

  window.addEventListener('resize', ()=> setTimeout(()=>MAP.invalidateSize(),150));
  window.addEventListener('orientationchange', ()=> setTimeout(()=>MAP.invalidateSize(),300));
});

function shareLink(){
  const url = location.href;
  if(navigator.share){
    navigator.share({title:'Lecco Outdoor — Mappa', text:'Scopri i locali all’aperto a Lecco', url}).catch(()=>{});
  }else{
    prompt('Copia questo link e incollalo in WhatsApp:', url);
  }
}

function openFilters(open){
  const ov = document.getElementById('filtersOverlay');
  ov.setAttribute('aria-hidden', open? 'false':'true');
  setTimeout(()=>MAP.invalidateSize(), 260);
}

function buildFilterChips(){
  const uniques = (arr)=>[...new Set(arr)].filter(Boolean).sort((a,b)=>a.localeCompare(b));

  const comuni = uniques(ALL.map(x=>x.comune));
  const cibi = uniques(ALL.flatMap(x=>x.tags.cibo));
  const drinks = uniques(ALL.flatMap(x=>x.tags.drink));
  const locs = uniques(ALL.flatMap(x=>x.tags.location));
  const servs = uniques(ALL.flatMap(x=>x.tags.servizi));

  const make = (wrapId, set, values)=>{
    const wrap = document.getElementById(wrapId);
    wrap.innerHTML = '';
    values.forEach(v=>{
      const b = document.createElement('button');
      b.className = 'chip'; b.textContent = v;
      b.onclick = ()=>{ 
        if(set.has(v)) set.delete(v); else set.add(v);
        b.classList.toggle('active');
      };
      wrap.appendChild(b);
    });
  };

  make('f_comune', FILTERS.comune, comuni);
  make('f_cibo', FILTERS.cibo, cibi);
  make('f_drink', FILTERS.drink, drinks);
  make('f_location', FILTERS.location, locs);
  make('f_servizi', FILTERS.servizi, servs);

  // price chips listeners
  document.querySelectorAll('#f_prezzo .chip').forEach(b=>{
    b.addEventListener('click', ()=>{
      const p = parseInt(b.dataset.price,10);
      if(FILTERS.prezzo.has(p)) FILTERS.prezzo.delete(p); else FILTERS.prezzo.add(p);
      b.classList.toggle('active');
    });
  });
}

function clearFilters(){
  for(const k of Object.keys(FILTERS)){
    FILTERS[k].clear();
  }
  document.querySelectorAll('.chip.active').forEach(el=>el.classList.remove('active'));
  CURRENT = [...ALL];
  plotMarkers(CURRENT);
  fitAll();
}

function applyFilters(){
  CURRENT = ALL.filter(x=>{
    if(FILTERS.comune.size && !FILTERS.comune.has(x.comune)) return false;
    if(FILTERS.cibo.size && ![...FILTERS.cibo].some(t=>x.tags.cibo.includes(t))) return false;
    if(FILTERS.drink.size && ![...FILTERS.drink].some(t=>x.tags.drink.includes(t))) return false;
    if(FILTERS.location.size && ![...FILTERS.location].some(t=>x.tags.location.includes(t))) return false;
    if(FILTERS.servizi.size && ![...FILTERS.servizi].some(t=>x.tags.servizi.includes(t))) return false;
    if(FILTERS.prezzo.size && !FILTERS.prezzo.has(x.price_band.length)) return false;
    return true;
  });
  plotMarkers(CURRENT);
  fitAll();
}

let MARKER_LAYER = L.layerGroup();
function plotMarkers(items){
  MARKER_LAYER.clearLayers(); MAP.addLayer(MARKER_LAYER);
  MARKERS = [];
  items.forEach(d=>{
    const icon = L.divIcon({className:'red-dot', html:'', iconSize:[14,14]});
    const m = L.marker([d.lat, d.lng], { title:d.name, icon });
    m.on('click', ()=>openVenue(d));
    MARKER_LAYER.addLayer(m);
    MARKERS.push(m);
  });
}

function fitAll(){
  if(!MARKERS.length){ MAP.setView([45.853,9.39], 13); return; }
  const g = L.featureGroup(MARKERS);
  MAP.fitBounds(g.getBounds().pad(0.15));
}

function openVenue(d){
  const modal = document.getElementById('venueModal');
  modal.style.display = 'block';
  document.getElementById('v_name').textContent = d.name;
  document.getElementById('v_address').textContent = d.address;
  const img = document.getElementById('v_image');
  img.src = d.image && d.image.length>5 ? d.image : './assets/placeholder.svg';
  const chips = [];
  d.tags.cibo.forEach(t=>chips.push(`<span class="chip">${t}</span>`));
  d.tags.drink.forEach(t=>chips.push(`<span class="chip">${t}</span>`));
  d.tags.location.forEach(t=>chips.push(`<span class="chip">${t}</span>`));
  d.tags.servizi.forEach(t=>chips.push(`<span class="chip">${t}</span>`));
  document.getElementById('v_tags').innerHTML = chips.join(' ');
  document.getElementById('v_price').textContent = d.price_band || '';
  document.getElementById('v_hours').textContent = d.hours || '—';
  document.getElementById('v_contacts').textContent = d.contacts || '—';
  const link = d.best_link && d.best_link.length>5 ? d.best_link : `https://www.google.com/search?q=${encodeURIComponent(d.name+' '+d.address)}`;
  document.getElementById('v_link').href = link;
  const phoneMatch = (d.contacts||'').match(/(?:\+?\d[\d\s.]*){5,}/);
  const tel = phoneMatch ? phoneMatch[0].replace(/\s|\./g,'') : '';
  const callBtn = document.getElementById('v_call');
  callBtn.href = tel ? `tel:${tel}` : '#';
  callBtn.classList.toggle('disabled', !tel);
  document.getElementById('closeVenue').onclick = ()=>{ modal.style.display='none'; };
}

window.addEventListener('keydown', (e)=>{
  if(e.key === 'Escape'){
    const modal = document.getElementById('venueModal');
    if(modal.style.display === 'block'){ modal.style.display='none'; return; }
    openFilters(false);
  }
});
