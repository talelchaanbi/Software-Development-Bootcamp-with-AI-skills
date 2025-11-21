import React, { useEffect, useState } from 'react';
import './App.css';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const API_KEY = process.env.REACT_APP_OPENWEATHER_KEY;
const RECENT_KEY = 'weather_recent';
const FAV_KEY = 'weather_favs';
const UNITS_KEY = 'weather_units';

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recent, setRecent] = useState(() => JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'));
  const [favs, setFavs] = useState(() => JSON.parse(localStorage.getItem(FAV_KEY) || '[]'));
  const [units, setUnits] = useState(() => localStorage.getItem(UNITS_KEY) || 'metric');

  useEffect(() => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  }, [recent]);
  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  }, [favs]);
  useEffect(() => {
    localStorage.setItem(UNITS_KEY, units);
  }, [units]);

  function addRecent(name) {
    if (!name) return;
    setRecent((r) => [name, ...r.filter((x) => x !== name)].slice(0, 6));
  }

  function toggleFav(name) {
    setFavs((f) => (f.includes(name) ? f.filter((x) => x !== name) : [name, ...f]));
  }

  function formatTemp(t) {
    if (t === undefined || t === null) return '-';
    return `${Math.round(t)}°${units === 'metric' ? 'C' : 'F'}`;
  }

  function weatherBgClass(main) {
    if (!main) return 'bg-default';
    const m = main.toLowerCase();
    if (m.includes('clear')) return 'bg-clear';
    if (m.includes('cloud')) return 'bg-clouds';
    if (m.includes('rain') || m.includes('drizzle') || m.includes('thunder')) return 'bg-rain';
    if (m.includes('snow')) return 'bg-snow';
    return 'bg-default';
  }

  async function fetchByCity(q) {
    if (!API_KEY) {
      setError('Clé API OpenWeather non configurée. Ajoutez REACT_APP_OPENWEATHER_KEY dans .env.local et relancez le serveur.');
      return;
    }
    setLoading(true);
    setError('');
    setWeather(null);
    setCoords(null);
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(q)}&appid=${API_KEY}&units=${units}&lang=fr`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) {
        setError(data && data.message ? data.message : 'Erreur lors de la récupération de la météo.');
        return;
      }
      applyWeather(data);
      addRecent(data.name);
    } catch (err) {
      setError('Impossible de joindre le service météo.');
    } finally {
      setLoading(false);
    }
  }

  async function fetchByCoords(lat, lon) {
    if (!API_KEY) {
      setError('Clé API OpenWeather non configurée. Ajoutez REACT_APP_OPENWEATHER_KEY dans .env.local et relancez le serveur.');
      return;
    }
    setLoading(true);
    setError('');
    setWeather(null);
    setCoords(null);
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${units}&lang=fr`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) {
        setError(data && data.message ? data.message : 'Erreur lors de la récupération de la météo.');
        return;
      }
      applyWeather(data);
      addRecent(data.name);
    } catch (err) {
      setError('Impossible de joindre le service météo.');
    } finally {
      setLoading(false);
    }
  }

  function applyWeather(data) {
    const icon = data.weather && data.weather[0] ? data.weather[0].icon : null;
    const main = data.weather && data.weather[0] ? data.weather[0].main : '';
    setWeather({
      name: data.name,
      temp: data.main.temp,
      description: data.weather && data.weather[0] ? data.weather[0].description : '',
      icon,
      main,
      sunrise: data.sys && data.sys.sunrise,
      sunset: data.sys && data.sys.sunset,
    });
    if (data.coord) setCoords([data.coord.lat, data.coord.lon]);
  }

  async function handleSearch(e) {
    e && e.preventDefault();
    if (!city.trim()) {
      setError("Veuillez saisir le nom d'une ville.");
      return;
    }
    await fetchByCity(city.trim());
  }

  function handleUnitToggle() {
    setUnits((u) => (u === 'metric' ? 'imperial' : 'metric'));
  }

  function handleUseLocation() {
    if (!navigator.geolocation) {
      setError('Géolocalisation non supportée par votre navigateur.');
      return;
    }
    setError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchByCoords(pos.coords.latitude, pos.coords.longitude),
      () => setError("Impossible d'obtenir la position de l'utilisateur."),
      { timeout: 10000 }
    );
  }

  function iconUrl(icon) {
    return icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : null;
  }

  function timeFromUnix(ts) {
    if (!ts) return '-';
    return new Date(ts * 1000).toLocaleTimeString();
  }

  return (
    <div className={`app-root ${weather ? weatherBgClass(weather.main) : 'bg-default'}`}>
      <header className="search-header">
        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="text"
            aria-label="city"
            placeholder="Entrez le nom d'une ville (ex. Paris)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-button" disabled={loading}>
            {loading ? 'Recherche...' : 'Rechercher'}
          </button>
          <button type="button" className="loc-button" onClick={handleUseLocation} title="Utiliser ma position">
            📍
          </button>
          <button type="button" className="unit-button" onClick={handleUnitToggle} title="Toggle °C/°F">
            {units === 'metric' ? '°C' : '°F'}
          </button>
        </form>
      </header>

      <main className="content">
        <aside className="side">
          <div className="panel">
            <h3>Recherches récentes</h3>
            <div className="recent-list">
              {recent.length === 0 && <div className="muted">Aucune recherche récente</div>}
              {recent.map((r) => (
                <button key={r} className="recent-item" onClick={() => fetchByCity(r)}>{r}</button>
              ))}
            </div>
          </div>

          <div className="panel">
            <h3>Favoris</h3>
            <div className="fav-list">
              {favs.length === 0 && <div className="muted">Aucun favori</div>}
              {favs.map((f) => (
                <div key={f} className="fav-item">
                  <button className="fav-name" onClick={() => fetchByCity(f)}>{f}</button>
                  <button className="fav-remove" onClick={() => toggleFav(f)}>★</button>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <section className="main-panel">
          {error && <div className="error">Erreur: {error}</div>}

          {weather && (
            <section className="weather-card">
              <div className="weather-head">
                <h2>{weather.name}</h2>
                <button className={`fav-toggle ${favs.includes(weather.name) ? 'active' : ''}`} onClick={() => toggleFav(weather.name)} title="Ajouter aux favoris">{favs.includes(weather.name) ? '★' : '☆'}</button>
              </div>
              <div className="weather-body">
                <div className="weather-main">
                  {weather.icon && <img src={iconUrl(weather.icon)} alt="icone météo" className="weather-icon" />}
                  <div>
                    <p className="temp">{formatTemp(weather.temp)}</p>
                    <p className="desc">{weather.description}</p>
                  </div>
                </div>

                <div className="weather-extra">
                  <div>Lever: {timeFromUnix(weather.sunrise)}</div>
                  <div>Coucher: {timeFromUnix(weather.sunset)}</div>
                </div>
              </div>
            </section>
          )}

          {coords ? (
            <section className="map-wrap">
              <MapContainer center={coords} zoom={10} scrollWheelZoom={false} className="map">
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={coords}>
                  <Popup>
                    {weather ? `${weather.name} — ${formatTemp(weather.temp)}` : 'Position'}
                  </Popup>
                </Marker>
              </MapContainer>
            </section>
          ) : (
            weather && <div className="no-coords">Coordonnées non disponibles pour la ville.</div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
