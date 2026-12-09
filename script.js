const guestCode = new URLSearchParams(window.location.search).get('c');
const guestHeading = document.querySelector('.guest-name');
guestHeading.textContent = guestCode && Object.hasOwn(INVITATION_CODES, guestCode)
  ? INVITATION_CODES[guestCode]
  : 'Дорогой гость!';

document.querySelectorAll('[data-link]').forEach(link => {
  link.href = WEDDING_LINKS[link.dataset.link];
});

// Original 440 × 4354 Figma coordinates.
const positions = [
 ['group-13',375,95,31,27],['group-31',78,21,46,50],
 ['group-32-1',64,1798,36,40],['group-32',34,122,36,40],
 ['group-33',383,336,53,58],['group-34',328,1750,53,58],
 ['group-36-1',57,1725,31,27],
 ['group-36',46,553,31,27],['group-37',25,871,36,40],
 ['group-40',386,2219,31,27],['group-42',338,2550,40,43],
 ['group-43-1',95,2930,31,27],['group-43',384,2707,31,27],
 ['group-48',3,3036,64,70],['group-49',368,3436,64,70],
 ['group-50',349,3956,64,70],['group-51',15,4339,64,70],
 ['group-52',80,4371,42,46],['group-53',-29,172,124,136],
 ['group-54',304,22,182,184],
 ['group-56',341,734,25,27],['group-57',63,1001,31,27],
 ['group-58',28,1645,88,89],['group-59',20,1985,131,136],
 ['group-60',344,3120,92,101],['group-61',86,3510,36,39],
 ['group-62',91,3719,31,27],['group-63',409,3936,24,19],
 ['star-1',355,1489,116,158],['star-10',359,2888,49,46],
 ['star-4',302,371,110,104],['star-5',-158,543,118,226],
 ['star-6',420,1691,66,68],['vector-36-1',346,2119,61,66],
 ['vector-36',333,910,108,140],['vector-37',53,643,67,72],
 ['vector-39-1',381,2085,36,39],['vector-39',405,897,36,39],
 ['vector-42',14,2487,80,87],['vector-59',30,3571,56,61],
 ['vector-60',79,1196,25,26],['vector-61',363,4045,56,61]
];

const background = document.getElementById('background');
const ornaments = document.getElementById('ornaments');
const stage = document.getElementById('stage');
const loading = document.getElementById('loading');
const retry = document.getElementById('retry');
const lowerLoader = document.getElementById('lower-loader');
const retryLower = document.getElementById('retry-lower');
const FIRST_SECTION_END = 1244;
const scale = () => document.documentElement.style.setProperty('--scale', String(Math.min(innerWidth / 440, 1)));
scale();
addEventListener('resize', scale, {passive:true});

const topImages = [document.querySelector('img[src="assets/main-group-70.webp"]')];
const lowerImages = [...document.querySelectorAll('img[data-src]')];
const backgroundStripCount = 7;
const backgroundStripHeight = 622;
for (let i = 0; i < backgroundStripCount; i++) {
  const img = new Image();
  img.dataset.src = `assets/background-${String(i+1).padStart(2,'0')}.webp`;
  img.alt = '';
  img.width = 440;
  img.height = backgroundStripHeight;
  img.style.top = `${i * backgroundStripHeight}px`;
  img.loading = 'eager';
  if (i < 2) {
    img.fetchPriority = 'high';
    img.src = img.dataset.src;
    topImages.push(img);
  } else lowerImages.push(img);
  background.append(img);
}
const backgroundTail = background.lastElementChild.cloneNode();
backgroundTail.className = 'background-tail';
backgroundTail.style.top = `${backgroundStripCount * backgroundStripHeight}px`;
lowerImages.push(backgroundTail);
background.append(backgroundTail);
positions.forEach(([name,x,y,w,h],i) => {
  const img = new Image();
  if (y < FIRST_SECTION_END) {
    img.src = ORNAMENT_TOP_DATA[name];
    topImages.push(img);
  } else {
    img.dataset.ornament = name;
    lowerImages.push(img);
  }
  img.alt = '';
  img.className = 'ornament';
  img.loading = 'eager';
  Object.assign(img.style,{left:`${x}px`,top:`${y}px`,width:`${w}px`,height:`${h}px`,
    '--from-x': i%2 ? '180px':'-180px',
    '--rotation':i%2 ? '110deg':'-110deg',
    '--duration':`${1.05+(i%5)*.12}s`,
    '--delay':`${Math.min(y/4354*1.4,1.4)+(i%4)*.08}s`});
  ornaments.append(img);
});

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  }
}, {rootMargin:'0px 0px -10% 0px',threshold:0});

function observeSection(start, end) {
  document.querySelectorAll('.reveal, .ornament').forEach(element => {
    if (element.offsetTop >= start && element.offsetTop < end) observer.observe(element);
  });
}

function imageTop(img) {
  return img.closest('.main-button, .note-button, .calendar')?.offsetTop ?? img.offsetTop;
}

async function imageReady(img) {
  if (!img.complete) await new Promise((resolve,reject) => {
    img.addEventListener('load',resolve,{once:true});
    img.addEventListener('error',reject,{once:true});
  });
  if (!img.naturalWidth) throw Error(img.currentSrc || img.src);
  if (img.decode) await img.decode();
}

let restScriptPromise;
function loadRestScript() {
  if (!restScriptPromise) restScriptPromise = new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = 'ornaments-rest.js';
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  return restScriptPromise;
}

function registerCache() {
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

function saveAssetsForNextVisit(images, extraPaths) {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  const urls = [...new Set(images
    .map(img => img.currentSrc || img.src)
    .filter(src => src.startsWith(location.origin)))];
  for (const path of extraPaths) {
    urls.push(new URL(path, location.href).href);
  }
  navigator.serviceWorker.ready.then(registration => {
    registration.active?.postMessage({type:'CACHE_ASSETS',urls});
  }).catch(() => {});
}

async function loadLowerSection() {
  try {
    // Начинаем запрашивать ближайшие изображения одновременно с файлом снежинок.
    for (const img of lowerImages) {
      if (imageTop(img) < 2488 && img.dataset.src) img.src = img.dataset.src;
    }
    await loadRestScript();
    let start = FIRST_SECTION_END;
    for (const end of [2488, 3772, Infinity]) {
      const images = lowerImages.filter(img => imageTop(img) >= start && imageTop(img) < end);
      for (const img of images) {
        if (!img.hasAttribute('src')) {
          img.src = img.dataset.src || ORNAMENT_REST_DATA[img.dataset.ornament];
        }
      }
      await Promise.all(images.map(imageReady));
      observeSection(start, end);
      if (end === Infinity) {
        document.documentElement.style.setProperty('--visible-height', 'var(--invitation-height)');
        lowerLoader.hidden = true;
      } else {
        lowerLoader.style.top = `${end}px`;
        document.documentElement.style.setProperty('--visible-height', `${end + 116}px`);
      }
      start = end;
    }
    saveAssetsForNextVisit(lowerImages, ['ornaments-rest.js']);
  } catch (error) {
    lowerLoader.children[1].textContent = 'Не удалось загрузить продолжение. Проверьте соединение.';
    retryLower.hidden = false;
    console.error(error);
  }
}

async function loadFirstSection() {
  retry.hidden = true;
  loading.querySelector('span').textContent = 'Загружаем приглашение…';
  try {
    await Promise.all([
      document.fonts.load('30px Zdravaya'),
      document.fonts.load('17px Boingster'),
      ...topImages.map(imageReady),
    ]);
    stage.hidden = false;
    observeSection(0, FIRST_SECTION_END);
    requestAnimationFrame(() => {
      document.body.classList.add('ready');
      registerCache();
      saveAssetsForNextVisit(topImages, ['style.css?v=11','script.js?v=9','ornaments-top.js?v=2']);
      setTimeout(loadLowerSection, 0);
    });
  } catch(error) {
    loading.querySelector('span').textContent = 'Не удалось загрузить приглашение. Проверьте соединение.';
    retry.hidden = false;
    console.error(error);
  }
}
retry.addEventListener('click',() => location.reload());
retryLower.addEventListener('click',() => location.reload());
loadFirstSection();
