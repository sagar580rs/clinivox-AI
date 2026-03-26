// doctorFinder.js
let map, userMarker, resultsLayer;
let currentLat = null, currentLon = null; // store user position for filtering

function initMap() {
  map = L.map('map');
  resultsLayer = L.layerGroup().addTo(map);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);
}

function showPosition(position) {
  const lat = position.coords.latitude;
  const lon = position.coords.longitude;
  currentLat = lat;
  currentLon = lon;
  map.setView([lat, lon], 14);
  if (userMarker) userMarker.setLatLng([lat, lon]);
  else userMarker = L.marker([lat, lon]).addTo(map).bindPopup('You are here').openPopup();

  queryOverpass(lat, lon);
}

function handleLocationError(err) {
  console.error('Geolocation error', err);
  alert('Unable to retrieve your location. Please allow location access and refresh.');
}

function queryOverpass(lat, lon, specialty = '') {
  const radius = 5000; // meters
  // base amenity list
  let clauses = [
    `node[amenity=doctors]`,
    `node[amenity=hospital]`,
    `node[amenity=clinic]`,
  ];
  // if a specialty filter is provided, try to match OSM tag `healthcare:speciality`
  if (specialty) {
    clauses = [`node[healthcare:speciality=${specialty}]`];
  }
  const joined = clauses.map(c => `${c}(around:${radius},${lat},${lon})`).join(';');
  const query = `[out:json][timeout:25];(${joined};);out body;`;
  const url = 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(query);

  fetch(url)
    .then((resp) => resp.json())
    .then((data) => {
      displayResults(data.elements, lat, lon);
    })
    .catch((err) => {
      console.error('Overpass error', err);
    });
}

function haversine(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // km
}

function displayResults(points, userLat, userLon) {
  resultsLayer.clearLayers();
  const resultsDiv = document.getElementById('results');
  resultsDiv.innerHTML = '';

  points.forEach((pt) => {
    const lat = pt.lat;
    const lon = pt.lon;
    const name = pt.tags && pt.tags.name ? pt.tags.name : 'Unnamed';
    const type = pt.tags && pt.tags.amenity ? pt.tags.amenity : 'unknown';
    const addr = [];
    ['addr:housenumber','addr:street','addr:city','addr:postcode'].forEach((k) => {
      if (pt.tags && pt.tags[k]) addr.push(pt.tags[k]);
    });
    const distance = haversine(userLat, userLon, lat, lon).toFixed(2);

    // marker
    const marker = L.marker([lat, lon]).addTo(resultsLayer);
    marker.bindPopup(`<strong>${name}</strong><br>${type}<br>${distance} km away`);

    // card
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <h3>${name}</h3>
      <p>Type: ${type}</p>
      <p>Location: ${addr.join(', ') || lat + ', ' + lon}</p>
      <p>Distance: ${distance} km</p>
      <p>Coords: ${lat.toFixed(5)}, ${lon.toFixed(5)}</p>
      <button data-lat="${lat}" data-lon="${lon}">View on Map</button>
    `;
    resultsDiv.appendChild(card);

    card.querySelector('button').addEventListener('click', () => {
      map.setView([lat, lon], 17);
      marker.openPopup();
    });
  });
}

window.addEventListener('DOMContentLoaded', () => {
  initMap();
  const btn = document.getElementById('filterBtn');
  btn.addEventListener('click', () => {
    const specialty = document.getElementById('specialty').value;
    if (currentLat !== null && currentLon !== null) {
      queryOverpass(currentLat, currentLon, specialty);
    }
  });

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(showPosition, handleLocationError);
  } else {
    alert('Geolocation not supported by your browser.');
  }
});
