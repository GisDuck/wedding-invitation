const guestCode = new URLSearchParams(window.location.search).get('code');
const guestHeading = document.querySelector('.guest-name');
guestHeading.textContent = guestCode && Object.hasOwn(INVITATION_CODES, guestCode)
  ? INVITATION_CODES[guestCode]
  : 'Дорогой гость!';

document.querySelectorAll('[data-link]').forEach(link => {
  link.href = WEDDING_LINKS[link.dataset.link];
});

// Original 440 × 4354 Figma coordinates. All 44 supplied ornaments are used.
const positions = [
 ['group-13',375,95,31,27],['group-31',78,21,46,50],
 ['group-32-1',64,1798,36,40],['group-32',34,122,36,40],
 ['group-33',383,336,53,58],['group-34',328,1750,53,58],
 ['group-35',253,105,40,43],['group-36-1',57,1725,31,27],
 ['group-36',46,553,31,27],['group-37',25,871,36,40],
 ['group-40',386,2219,31,27],['group-42',338,2550,40,43],
 ['group-43-1',95,2840,31,27],['group-43',384,2617,31,27],
 ['group-48',3,2946,64,70],['group-49',368,3336,64,70],
 ['group-50',349,3846,64,70],['group-51',15,4229,64,70],
 ['group-52',80,4261,42,46],['group-53',-29,172,124,136],
 ['group-54',304,22,182,184],['group-55',24,436,84,92],
 ['group-56',341,734,25,27],['group-57',63,1001,31,27],
 ['group-58',28,1645,88,89],['group-59',20,1985,131,136],
 ['group-60',344,3030,92,101],['group-61',86,3410,36,39],
 ['group-62',91,3609,31,27],['group-63',409,3826,24,19],
 ['star-1',355,1489,116,158],['star-10',359,2798,49,46],
 ['star-4',302,371,110,104],['star-5',-158,543,118,226],
 ['star-6',420,1691,66,68],['vector-36-1',346,2119,61,66],
 ['vector-36',333,910,108,140],['vector-37',53,643,67,72],
 ['vector-39-1',381,2085,36,39],['vector-39',405,897,36,39],
 ['vector-42',14,2487,80,87],['vector-59',30,3471,56,61],
 ['vector-60',79,1196,25,26],['vector-61',363,3935,56,61]
];

const background = document.getElementById('background');
const ornaments = document.getElementById('ornaments');
const stage = document.getElementById('stage');
const loading = document.getElementById('loading');
const retry = document.getElementById('retry');
const scale = () => document.documentElement.style.setProperty('--scale', String(Math.min(innerWidth / 440, 1)));
scale();
addEventListener('resize', scale, {passive:true});

const allImages = [...document.querySelectorAll('.main-element, .main-button img, .note-button img')];
for (let i = 0; i < 7; i++) {
  const img = new Image();
  img.src = `assets/background-${String(i+1).padStart(2,'0')}.webp`;
  img.alt = '';
  img.width = 440;
  img.height = 622;
  img.style.top = `${i*622}px`;
  img.loading = 'eager';
  img.fetchPriority = i === 0 ? 'high' : 'auto';
  background.append(img);
  allImages.push(img);
}
positions.forEach(([name,x,y,w,h],i) => {
  const img = new Image();
  img.src = `assets/ornament-${name}.webp`;
  img.alt = '';
  img.className = 'ornament';
  img.loading = 'eager';
  Object.assign(img.style,{left:`${x}px`,top:`${y}px`,width:`${w}px`,height:`${h}px`,
    '--from-x': i%2 ? '180px':'-180px',
    '--rotation':i%2 ? '110deg':'-110deg',
    '--duration':`${1.05+(i%5)*.12}s`,
    '--delay':`${Math.min(y/4354*1.4,1.4)+(i%4)*.08}s`});
  ornaments.append(img);
  allImages.push(img);
});

async function loadEverything(){
  retry.hidden = true;
  loading.querySelector('span').textContent = 'Загружаем приглашение…';
  try {
    await Promise.all([document.fonts.load('30px Zdravaya'),document.fonts.load('17px Boingster')]);
    await Promise.all(allImages.map(async img => {
      if (!img.complete) await new Promise((resolve,reject) => {img.addEventListener('load',resolve,{once:true});img.addEventListener('error',reject,{once:true});});
      if (!img.naturalWidth) throw Error(img.src);
      if (img.decode) await img.decode();
    }));
    stage.hidden = false;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }, {rootMargin:'0px 0px -10% 0px',threshold:0});
    document.querySelectorAll('.reveal, .ornament').forEach(element => observer.observe(element));
    requestAnimationFrame(() => document.body.classList.add('ready'));
  } catch(error) {
    loading.querySelector('span').textContent = 'Не удалось загрузить приглашение. Проверьте соединение.';
    retry.hidden = false;
    console.error(error);
  }
}
retry.addEventListener('click',() => location.reload());
loadEverything();
