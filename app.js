// ===== CONFIG =====
// 1) Insert your Mapbox token
mapboxgl.accessToken = 'YOUR_MAPBOX_ACCESS_TOKEN_HERE';

// 2) Shelters (lat, lng). Replace with real data later.
const shelters = [
  { id:'S1', name:'Central Shelter', capacity: 300, coords:[140.8719, 38.2682] }, // Sendai-ish
  { id:'S2', name:'Riverside Shelter', capacity: 180, coords:[140.88, 38.265] },
  { id:'S3', name:'Hilltop Shelter', capacity: 220, coords:[140.865, 38.2725] }
];

// 3) Simple quiz bank (per-shelter fallback)
const quizzes = [
  { q:'Tsunami evacuation: what should you do first near the coast after a strong quake?',
    options:['Pack food first','Go to higher ground immediately','Wait for official announcement'],
    correct:1 },
  { q:'What is the safest place during strong shaking indoors?',
    options:['Next to windows','Under sturdy table/desk','By tall bookshelves'],
    correct:1 },
  { q:'Which item is MOST essential for a go-bag?',
    options:['Important meds','Large frying pan','Photo album'],
    correct:0 }
];

// ===== STATE =====
const LS_KEY = 'shelter-quest-progress-v1';
let state = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
if(!state.points){ state = { points:0, streak:0, lastPlayDate:null, visited:{}, quizzes:{} }; }
updateHUD();

// ===== MAP INIT =====
const map = new mapboxgl.Map({
  container: 'map',
  style: 'mapbox://styles/mapbox/streets-v12',
  center: shelters[0].coords,
  zoom: 13
});

// Add user location control
map.addControl(new mapboxgl.GeolocateControl({
  positionOptions: { enableHighAccuracy: true },
  trackUserLocation: true,
  showUserHeading: true
}));

map.on('load', () => {
  // Add shelter markers
  shelters.forEach(s => {
    const el = document.createElement('div');
    el.className = 'marker';
    el.style.width = '20px';
    el.style.height = '20px';
    el.style.background = '#22c55e';
    el.style.borderRadius = '50%';
    el.style.border = '2px solid #064e3b';

    const marker = new mapboxgl.Marker(el)
      .setLngLat(s.coords)
      .setPopup(new mapboxgl.Popup().setHTML(`<strong>${s.name}</strong><br/>Capacity: ${s.capacity}`))
      .addTo(map);
  });
});

// ===== PROXIMITY CHECK =====
let userPos = null;
const missionBox = document.getElementById('missionBox');
const quizBtn = document.getElementById('quizBtn');

function haversineMeters(a, b){
  const toRad = d => d * Math.PI / 180;
  const R = 6371000;
  const dLat = toRad(b[1]-a[1]);
  const dLon = toRad(b[0]-a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h = Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2) * Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
}

// Use browser geolocation
if(navigator.geolocation){
  navigator.geolocation.watchPosition(pos => {
    userPos = [pos.coords.longitude, pos.coords.latitude];
    checkNearby();
  }, err => {
    console.warn('Geolocation error:', err.message);
  }, { enableHighAccuracy:true, maximumAge:5000, timeout:8000 });
}

let nearbyShelter = null;
function checkNearby(){
  if(!userPos) return;
  // find closest shelter
  let best = null;
  let bestD = Infinity;
  shelters.forEach(s => {
    const d = haversineMeters(userPos, s.coords);
    if(d < bestD){ bestD = d; best = s; }
  });
  if(best){
    const within = bestD <= 50; // 50m radius
    nearbyShelter = within ? best : null;
    missionBox.innerHTML = within
      ? `<p>✅ You are within <strong>${Math.round(bestD)} m</strong> of <strong>${best.name}</strong>. Quiz unlocked!</p>`
      : `<p>Closest: <strong>${best.name}</strong> is ${Math.round(bestD)} m away. Get within 50 m to unlock quiz.</p>`;
    quizBtn.disabled = !within;
  }
}

// ===== QUIZ MODAL =====
const modal = document.getElementById('modal');
const qTitle = document.getElementById('qTitle');
const qText = document.getElementById('qText');
const answers = document.getElementById('answers');

document.getElementById('closeModal').onclick = () => { modal.classList.add('hidden'); };

quizBtn.onclick = () => {
  const q = quizzes[Math.floor(Math.random()*quizzes.length)];
  openQuiz(q);
};

function openQuiz(q){
  qTitle.textContent = 'Shelter Quiz';
  qText.textContent = q.q;
  answers.innerHTML = '';
  q.options.forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.className = 'answer';
    btn.textContent = opt;
    btn.onclick = () => gradeAnswer(idx === q.correct);
    answers.appendChild(btn);
  });
  modal.classList.remove('hidden');
}

function gradeAnswer(isCorrect){
  const pts = isCorrect ? 10 : 2;
  state.points += pts;
  updateStreak();
  saveState();
  document.getElementById('points').textContent = state.points;
  answers.innerHTML = `<p>${isCorrect ? '🎉 Correct! +10 pts' : 'ℹ️ Not quite. +2 pts for trying.'}</p>`;
}

// ===== STREAK =====
function updateStreak(){
  const today = new Date().toISOString().slice(0,10);
  if(state.lastPlayDate !== today){
    state.streak = (state.lastPlayDate === null) ? 1 :
                   (new Date(today) - new Date(state.lastPlayDate) === 86400000 ? state.streak+1 : 1);
    state.lastPlayDate = today;
  }
}

function updateHUD(){
  document.getElementById('points').textContent = state.points;
  document.getElementById('streak').textContent = state.streak;
}

function saveState(){ localStorage.setItem(LS_KEY, JSON.stringify(state)); updateHUD(); }

// ===== RESET =====
document.getElementById('resetBtn').onclick = () => {
  if(confirm('Reset local progress?')){
    localStorage.removeItem(LS_KEY);
    state = { points:0, streak:0, lastPlayDate:null, visited:{}, quizzes:{} };
    updateHUD();
  }
};
