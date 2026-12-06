let currentCity = "Al Khobar";
let currentUnit = "C";
let sceneOverride = "auto";
let latestData = null;
let refreshTimer = null;

function fmtTemp(celsiusVal) {
  if (currentUnit === "F") return `${Math.round((celsiusVal * 9) / 5 + 32)}°F`;
  return `${Math.round(celsiusVal)}°C`;
}

function fmtShortTemp(celsiusVal) {
  if (currentUnit === "F") return `${Math.round((celsiusVal * 9) / 5 + 32)}°`;
  return `${Math.round(celsiusVal)}°`;
}

// Initialize Midnight Radar Map
const map = L.map("radar-map", { maxZoom: 12 }).setView([26.2794, 50.2083], 7);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap",
  className: "midnight-map-tiles",
}).addTo(map);

let cityMarker = L.circleMarker([26.2794, 50.2083], {
  radius: 8,
  fillColor: "#38bdf8",
  color: "#fff",
  weight: 2,
  fillOpacity: 1,
}).addTo(map);

let radarFrames = [];
let radarLayers = [];
let currentFrame = 0;
let animTimer = null;

async function loadRadar() {
  try {
    const res = await fetch("https://api.rainviewer.com/public/weather-maps.json");
    const data = await res.json();
    radarFrames = data.radar.past.slice(-5);

    radarFrames.forEach((frame) => {
      const layer = L.tileLayer(
        `${data.host}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`,
        { opacity: 0, zIndex: 10, maxNativeZoom: 6 }
      );
      layer.addTo(map);
      radarLayers.push(layer);
    });

    showRadarFrame(radarLayers.length - 1);
  } catch (e) {
    document.getElementById("radar-timestamp").textContent = "Radar ready";
  }
}

function showRadarFrame(idx) {
  radarLayers.forEach((l, i) => l.setOpacity(i === idx ? 0.68 : 0));
  currentFrame = idx;
  const ts = new Date(radarFrames[idx].time * 1000);
  document.getElementById("radar-timestamp").textContent =
    `Radar frame: ${ts.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}

document.getElementById("toggle-radar").addEventListener("click", (e) => {
  if (animTimer) {
    clearInterval(animTimer);
    animTimer = null;
    e.target.textContent = "Animate Radar";
  } else {
    e.target.textContent = "Pause Radar";
    animTimer = setInterval(() => {
      showRadarFrame((currentFrame + 1) % radarLayers.length);
    }, 700);
  }
});

function applyScene(themeName) {
  const orb = document.getElementById("celestial-orb");
  const stars = document.getElementById("stars");
  const clouds = document.querySelectorAll(".cloud");

  stars.style.opacity = "0";
  orb.style.opacity = "1";
  clouds.forEach((c) => (c.style.opacity = "0.85"));

  if (themeName === "night") {
    document.body.style.background = "linear-gradient(165deg, #050814 0%, #0f172a 52%, #1e1b4b 100%)";
    stars.style.opacity = "0.95";
    orb.style.background = "radial-gradient(circle, rgba(226, 232, 240, 0.85) 0%, rgba(148, 163, 184, 0.15) 45%, transparent 70%)";
    clouds.forEach((c) => (c.style.opacity = "0.25"));
  } else if (themeName === "rain") {
    document.body.style.background = "linear-gradient(165deg, #1e293b 0%, #334155 48%, #0f172a 100%)";
    orb.style.opacity = "0";
    clouds.forEach((c) => (c.style.opacity = "1"));
  } else if (themeName === "haze") {
    document.body.style.background = "linear-gradient(165deg, #c2410c 0%, #ea580c 42%, #1e3a8a 100%)";
    orb.style.background = "radial-gradient(circle, rgba(253, 186, 116, 0.9) 0%, rgba(249, 115, 22, 0.3) 50%, transparent 72%)";
  } else if (themeName === "cloudy") {
    document.body.style.background = "linear-gradient(165deg, #2563eb 0%, #64748b 55%, #1e293b 100%)";
    orb.style.opacity = "0.45";
  } else if (themeName === "snow") {
    document.body.style.background = "linear-gradient(165deg, #475569 0%, #94a3b8 50%, #1e293b 100%)";
    orb.style.opacity = "0.3";
  } else {
    document.body.style.background = "linear-gradient(165deg, #0284c7 0%, #0ea5e9 45%, #1d4ed8 100%)";
    orb.style.background = "radial-gradient(circle, rgba(254, 240, 138, 0.85) 0%, rgba(251, 191, 36, 0.25) 48%, transparent 72%)";
  }
}

function showError(message) {
  const banner = document.getElementById("error-banner");
  banner.textContent = `⚠️ ${message}`;
  banner.style.display = "block";
  document.getElementById("live-dot").style.background = "#ef4444";
  document.getElementById("updated-time").textContent = "Connection error — retrying on next cycle.";
}

function clearError() {
  document.getElementById("error-banner").style.display = "none";
  document.getElementById("live-dot").style.background = "#4ade80";
}

function renderUI() {
  if (!latestData) return;
  const data = latestData;

  const activeTheme =
    sceneOverride !== "auto"
      ? sceneOverride
      : !data.isDay
      ? "night"
      : data.current.theme;
  applyScene(activeTheme);

  document.getElementById("hero-city").textContent = `${data.city}, ${data.country}`;
  document.getElementById("updated-time").textContent =
    `Last updated: ${data.updated} • Timezone: ${data.timezone} • Auto-updates every 15 min`;
  document.getElementById("hero-icon").textContent = data.current.icon;
  document.getElementById("hero-temp").textContent = fmtShortTemp(data.current.temp);
  document.getElementById("hero-cond").textContent = data.current.condition;

  document.getElementById("m-feels").textContent = fmtTemp(data.current.feelsLike);
  document.getElementById("m-humidity").textContent = `${data.current.humidity}%`;
  document.getElementById("m-wind").textContent = `${data.current.wind} km/h`;
  document.getElementById("m-aqi").textContent = data.current.aqi;
  document.getElementById("m-aqi-note").textContent =
    data.current.aqi <= 50 ? "Good air quality" : data.current.aqi <= 100 ? "Moderate" : "High particulates";
  document.getElementById("m-uv").textContent = data.current.uv;

  document.getElementById("warnings-container").innerHTML = data.warnings
    .map(
      (w) => `
      <div class="alert-box alert-${w.level}">
        <div style="font-size:1.4rem;">${w.level === "safe" ? "✅" : "⚠️"}</div>
        <div>
          <strong>${w.title}</strong>
          <div style="font-size:0.85rem; color:#f1f5f9; margin-top:2px;">${w.detail}</div>
        </div>
      </div>`
    )
    .join("");

  document.getElementById("hourly-strip").innerHTML = data.hourly
    .map(
      (h) => `
      <div class="hour-item">
        <div class="hour-time">${h.time}</div>
        <div class="hour-icon">${h.icon}</div>
        <div class="hour-temp">${fmtShortTemp(h.temp)}</div>
      </div>`
    )
    .join("");

  document.getElementById("forecast-title").textContent = `📅 7-Day ${data.city} Forecast`;
  document.getElementById("forecast-list").innerHTML = data.forecast
    .map((day, idx) => {
      const d = new Date(day.date + "T12:00:00");
      const dayName =
        idx === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      const barWidth = Math.min(100, Math.max(20, (day.high + 5) * 2.2));
      return `
        <div class="forecast-row">
          <strong>${dayName}</strong>
          <span style="font-size:1.25rem;">${day.icon}</span>
          <span style="color:#bae6fd; font-size:0.82rem;">💧 ${day.rainChance}%</span>
          <div class="temp-bar-wrap">
            <span style="color:#cbd5e1;">${fmtShortTemp(day.low)}</span>
            <div class="temp-bar"><div class="temp-bar-fill" style="width:${barWidth}%"></div></div>
            <strong>${fmtShortTemp(day.high)}</strong>
          </div>
        </div>`;
    })
    .join("");

  document.getElementById("activities-title").textContent = `✨ Recommended Things To Do in ${data.city} Today`;
  document.getElementById("activities-grid").innerHTML = data.activities
    .map(
      (a) => `
      <div class="activity-card">
        <div class="activity-icon">${a.icon}</div>
        <div>
          <div class="activity-title">${a.title}</div>
          <div class="activity-place">📍 ${a.place}</div>
          <span class="activity-tag">${a.tag}</span>
        </div>
      </div>`
    )
    .join("");

  document.getElementById("world-grid").innerHTML = data.worldCities
    .map(
      (c) => `
      <div class="activity-card" style="cursor:pointer;" onclick="fetchCity('${c.name}')">
        <div class="activity-icon">${c.icon}</div>
        <div>
          <div class="activity-title">${c.name}</div>
          <div class="activity-place">Live Temp: <strong>${fmtTemp(c.temp)}</strong></div>
          <span class="activity-tag">Click to inspect</span>
        </div>
      </div>`
    )
    .join("");
}

async function fetchCity(cityQuery) {
  currentCity = cityQuery;
  document.getElementById("updated-time").textContent = `Fetching live data for ${cityQuery}...`;
  try {
    const res = await fetch(`${CONFIG.HELPER_URL}?city=${encodeURIComponent(cityQuery)}`);
    const data = await res.json();

    if (!res.ok || data.error) {
      showError(data.error || "Could not load weather data from the server.");
      return;
    }

    clearError();
    latestData = data;
    map.flyTo([data.lat, data.lon], 7, { duration: 1.4 });
    cityMarker.setLatLng([data.lat, data.lon]).bindPopup(`<b>${data.city}</b><br>${data.country}`);
    renderUI();
  } catch (err) {
    showError("Unable to reach the Supabase Edge Function. Please check your connection.");
    console.error(err);
  }
}

// Rule 5 & Step 9: Auto-refresh timer that stops when the browser tab is hidden
function startAutoRefresh() {
  if (refreshTimer) clearInterval(refreshTimer);
  refreshTimer = setInterval(() => {
    if (!document.hidden) {
      fetchCity(currentCity);
    }
  }, CONFIG.REFRESH_INTERVAL_MS);
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    clearInterval(refreshTimer);
    refreshTimer = null;
  } else {
    fetchCity(currentCity);
    startAutoRefresh();
  }
});

// Event Listeners
document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const val = document.getElementById("city-input").value.trim();
  if (val) fetchCity(val);
});

document.querySelectorAll(".city-chip").forEach((btn) => {
  btn.addEventListener("click", () => fetchCity(btn.dataset.city));
});

document.getElementById("unit-toggle").addEventListener("click", (e) => {
  if (!e.target.dataset.unit) return;
  currentUnit = e.target.dataset.unit;
  document.querySelectorAll("#unit-toggle .pill-btn").forEach((b) => b.classList.remove("active"));
  e.target.classList.add("active");
  renderUI();
});

document.getElementById("scene-toggle").addEventListener("click", (e) => {
  if (!e.target.dataset.scene) return;
  sceneOverride = e.target.dataset.scene;
  document.querySelectorAll("#scene-toggle .pill-btn").forEach((b) => b.classList.remove("active"));
  e.target.classList.add("active");
  renderUI();
});

loadRadar();
fetchCity(currentCity);
startAutoRefresh();
