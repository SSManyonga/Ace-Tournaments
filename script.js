// Catches mistakes
'use strict';
// DOM element references and global variables
const playerForm = document.querySelector('#player-form');
const eventForm = document.querySelector('#event-form');
const favoriteForm = document.querySelector('#favorite-form');
const clearFavoritesButton = document.querySelector('#clear-favorites');
const advanceButton = document.querySelector('#advance-score');
const storageKey = 'ace-tennis-favorites';
let favorites = [];

// search normalization helper
function normalize(text) {
  return text.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

// Player search feature
// M3 feature: Player search responds live as the visitor types.
function filterPlayers() {
  const query = normalize(playerForm.elements.query.value);
  const tour = playerForm.elements.tour.value;
  let count = 0;
  for (const row of document.querySelector('#players').rows) {
    row.hidden = !normalize(row.textContent).includes(query) || Boolean(tour && row.dataset.tour !== tour);
    if (!row.hidden) count++;
  }
  document.querySelector('#player-status').textContent = count ? `${count} players found.` : 'No matching players.';
}

// tournament filters feature
// M3 feature: Tour and surface filters update the directory on submission.
function filterEvents(event) {
  event.preventDefault();
  const query = normalize(eventForm.elements.query.value);
  const tour = eventForm.elements.tour.value;
  const surface = eventForm.elements.surface.value;
  let count = 0;
  for (const row of document.querySelector('#events').rows) {
    const matchesTour = !tour || row.dataset.tour.split(' ').includes(tour);
    row.hidden = !normalize(row.textContent).includes(query) || !matchesTour || Boolean(surface && row.dataset.surface !== surface);
    if (!row.hidden) count++;
  }
  document.querySelector('#event-status').textContent = count ? `${count} events found.` : 'No matching events.';
}

// display and save favorite players
// M3 feature: Create each favorite list item from a validated selection.
// Milestone 6 (localStorage): Show a starter message when favorites are empty.
function renderFavorites() {
  const list = document.querySelector('#favorites');
  list.replaceChildren();
    if (favorites.length === 0) {
    const message = document.createElement('li');
    message.textContent = 'No favorite players yet. Choose a player above to add one.';
    list.appendChild(message);
    return;
  }
  for (const name of favorites) {
    const item = document.createElement('li');
    item.textContent = name;
    list.appendChild(item);
  }
}
// Milestone 6 (localStorage): Save the full favorites array.
function saveFavorites() {
  localStorage.setItem(storageKey, JSON.stringify(favorites));
}
function addFavorite(event) {
  event.preventDefault();
  const name = favoriteForm.elements.player.value;
  const status = document.querySelector('#favorite-status');
  if (!name || favorites.includes(name)) {
    status.textContent = name ? `${name} is already in your favorites.` : 'Choose a player first.';
    return;
  }
  favorites.push(name);
  renderFavorites();
  favoriteForm.reset();
  try {
    saveFavorites();
    status.textContent = `${name} saved to favorites.`;
  } catch {
    status.textContent = `${name} added for this visit. Browser storage is unavailable.`;
  } 
}

// Practice scoreboard
const sampleScores = [
  'First set, 0–0 in games', 'First set, 1–0 in games', 'First set, 1–1 in games',
  'First set, 2–1 in games', 'First set, 2–2 in games', 'First set, 3–2 in games'
];
let scoreStep = 0;

// Practice scoreboard
// M3 feature: Clicking advances the visible sample match score.
function advanceScore() {
  scoreStep = (scoreStep + 1) % sampleScores.length;
  document.querySelector('#practice-score').textContent = `Player A vs. Player B · ${sampleScores[scoreStep]}`;
  advanceButton.textContent = scoreStep === sampleScores.length - 1 ? 'Restart sample score' : 'Advance sample score';
}

//Search and scoreboard Event Listeners
if (playerForm) {
  playerForm.elements.query.addEventListener('input', filterPlayers);// filter players as the user types
  playerForm.elements.tour.addEventListener('change', filterPlayers);
  playerForm.addEventListener('submit', event => {
    event.preventDefault();
    filterPlayers();
  });
  filterPlayers();
}

if (eventForm) eventForm.addEventListener('submit', filterEvents);
if (advanceButton) advanceButton.addEventListener('click', advanceScore);


// load saved favorites from localStorage
// Milestone 6 (localStorage): Load saved favorite players.
function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const available = Array.from(favoriteForm.elements.player.options, option => option.value).filter(Boolean);
    if (Array.isArray(saved)) favorites = [...new Set(saved.filter(name => available.includes(name)))];
  } catch {
    // Start with an empty session list if storage is unavailable.
    favorites = [];
  }
}

// Clear Favorites
// Milestone 6 (localStorage): Clear saved favorite players.
function clearFavorites() {
  const status = document.querySelector('#favorite-status');

  try {
    localStorage.removeItem(storageKey);
  } catch {
    status.textContent = 'Could not clear favorites because browser storage is unavailable.';
    return;
  }

  favorites = [];
  renderFavorites();
  status.textContent = 'Favorites cleared.';
}
// Favorite page setup 
// Milestone 6 (localStorage) - restore favorites and connect the controls.
if (favoriteForm) {
  loadFavorites();
  renderFavorites();
  favoriteForm.addEventListener('submit', addFavorite);

  if (clearFavoritesButton) {
    clearFavoritesButton.addEventListener('click', clearFavorites);
  }
}
