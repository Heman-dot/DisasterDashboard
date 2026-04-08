const map = L.map('map').setView([20, 0], 2);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

let markers = [];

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

// Load events
function loadEvents() {

  markers.forEach(m => map.removeLayer(m));
  markers = [];

  fetch("https://eonet.gsfc.nasa.gov/api/v3/events?status=open")
    .then(res => res.json())
    .then(data => {

      const events = data.events.slice(0, 500);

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
    })
    .catch(err => {
      console.error("Error fetching data:", err);
    });
}

loadEvents();
setTimeout(() => {
  map.invalidateSize();
}, 100);