const map = L.map('map').setView([20, 0], 2);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

let markers = [];
let allEvents = []; 

function getColor(category) {
  switch (category) {
    case "Wildfires": return "red";
    case "Severe Storms": return "blue";
    case "Floods": return "green";
    case "Volcanoes": return "orange";
    default: return "gray";
  }
}

function updateDetails(event) {
  const panel = document.getElementById("details");

  panel.innerHTML = `
    <h3>${event.title}</h3>
    <p><b>Category:</b> ${event.categories?.[0]?.title || "N/A"}</p>
    <p><b>Date:</b> ${event.geometry?.[0]?.date || "N/A"}</p>
    <p><b>Status:</b> ${event.closed ? "Closed" : "Active"}</p>
  `;
}

function renderEvents(events) {

  markers.forEach(m => map.removeLayer(m));
  markers = [];

  events.forEach(event => {

    if (!event.geometry || event.geometry.length === 0) return;

    const coords = event.geometry[0].coordinates;
    if (!coords || coords.length < 2) return;

    const lon = coords[0];
    const lat = coords[1];

    const category = event.categories?.[0]?.title || "Other";
    const color = getColor(category);

    const marker = L.circleMarker([lat, lon], {
      radius: 6,
      color: color,
      fillColor: color,
      fillOpacity: 0.8
    }).addTo(map);

    marker.on("click", () => {
      updateDetails(event);
    });

    markers.push(marker);
  });
}

function loadEvents() {

  fetch("https://eonet.gsfc.nasa.gov/api/v3/events?status=open")
    .then(res => res.json())
    .then(data => {

      allEvents = data.events.slice(0, 5000); // limit for performance
      renderEvents(allEvents);
    })
    .catch(err => {
      console.error("Error fetching data:", err);
    });
}

function searchLocation() {
  const query = document.getElementById("searchBox").value.trim();

  if (!query) return;

  fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}`)
    .then(res => res.json())
    .then(data => {

      if (data.length === 0) {
        alert("Location not found");
        return;
      }

      const lat = parseFloat(data[0].lat);
      const lon = parseFloat(data[0].lon);

      map.setView([lat, lon], 6);

      const filtered = allEvents.filter(event => {
        if (!event.geometry || event.geometry.length === 0) return false;

        const coords = event.geometry[0].coordinates;
        const eLon = coords[0];
        const eLat = coords[1];

        return Math.abs(eLat - lat) < 5 && Math.abs(eLon - lon) < 5;
      });

      renderEvents(filtered);
    })
    .catch(err => {
      console.error("Search error:", err);
    });
}

function resetMap() {
  document.getElementById("searchBox").value = "";

  map.setView([20, 0], 2);
  renderEvents(allEvents);
}

loadEvents();

setTimeout(() => {
  map.invalidateSize();
}, 100);