/*
 * Proyecto de Geolocalización
 * Autor: Valeria Rosario Lobo
 * Comisión 1, Trabajo Práctico N°1
 */

// Variable para el mapa
let map;
// Variable para el marcador
let marker;

// Función para inicializar el mapa en una ubicación predeterminada
function initMap() {
    // Si el mapa ya existe, no hacemos nada
    if (map) return;

    // Inicializa el mapa en una ubicación por defecto (puedes cambiarla)
    map = L.map('map').setView([0, 0], 2); // [lat, lng], zoom

    // Agrega las "capas" de OpenStreetMap al mapa
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Agrega un evento de click al mapa para colocar un marcador manualmente
    map.on('click', onMapClick);
}

// Función para obtener la ubicación del usuario
function getLocation() {
    // Verificamos si el navegador soporta la geolocalización
    if ("geolocation" in navigator) {
        // Muestra un mensaje de estado
        updateStatus("Buscando tu ubicación... 📍");
        // Opciones para la geolocalización
        const options = {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
        };
        // Llama a la función de geolocalización y maneja el éxito o el error
        navigator.geolocation.getCurrentPosition(success, error, options);
    } else {
        // Muestra un mensaje si la geolocalización no es compatible
        updateStatus("Tu navegador no soporta geolocalización.");
    }
}

// Función que se ejecuta si se obtiene la ubicación con éxito
function success(pos) {
    const coords = pos.coords;
    const lat = coords.latitude;
    const lng = coords.longitude;
    const acc = coords.accuracy;

    // Actualiza la interfaz con los datos obtenidos
    updateInfo(lat, lng, acc);
    updateStatus("Ubicación encontrada 🎉");

    // Coloca el marcador en el mapa
    setMarker(lat, lng, `Precisión: ${acc} metros`);

    // Centra el mapa en la ubicación del usuario
    map.setView([lat, lng], 15); // Nivel de zoom 15 para un buen detalle
}

// Función que se ejecuta si hay un error al obtener la ubicación
function error(err) {
    // Muestra un mensaje de error detallado
    updateStatus(`Error: ${err.message}. Intenta hacer click en el mapa.`);
    console.warn(`ERROR(${err.code}): ${err.message}`);
}

// Función para actualizar los elementos de la interfaz (latitud, longitud, precisión)
function updateInfo(lat, lng, acc) {
    document.getElementById('lat').textContent = lat.toFixed(6);
    document.getElementById('lng').textContent = lng.toFixed(6);
    document.getElementById('acc').textContent = acc ? acc.toFixed(2) : 'N/A';
}

// Función para actualizar el estado en el div con id "status"
function updateStatus(message) {
    document.getElementById('status').textContent = message;
}

// Función para colocar un marcador en el mapa
function setMarker(lat, lng, popupText) {
    // Si ya existe un marcador, lo elimina
    if (marker) {
        map.removeLayer(marker);
    }
    // Crea un nuevo marcador y lo agrega al mapa
    marker = L.marker([lat, lng]).addTo(map);
    // Agrega un popup con texto al marcador
    if (popupText) {
        marker.bindPopup(popupText).openPopup();
    }
}

// Función para manejar el clic en el mapa
function onMapClick(e) {
    const lat = e.latlng.lat;
    const lng = e.latlng.lng;
    
    // Actualiza la interfaz con las coordenadas del clic
    updateInfo(lat, lng, null);
    updateStatus("Ubicación marcada en el mapa. 🖱️");

    // Coloca un marcador en la posición del clic
    setMarker(lat, lng, `Lat: ${lat.toFixed(6)}, Lng: ${lng.toFixed(6)}`);
}

// Función para limpiar el marcador del mapa y la información
function clearMarker() {
    if (marker) {
        map.removeLayer(marker);
        marker = null;
        updateInfo('—', '—', '—');
        updateStatus("Marcador limpiado.");
    }
}

// Función para copiar las coordenadas al portapapeles
function copyCoordinates() {
    const lat = document.getElementById('lat').textContent;
    const lng = document.getElementById('lng').textContent;
    const coords = `${lat}, ${lng}`;
    
    // Si las coordenadas no son las iniciales, las copia
    if (lat !== '—' && lng !== '—') {
        navigator.clipboard.writeText(coords)
            .then(() => {
                updateStatus("Coordenadas copiadas al portapapeles. ✅");
            })
            .catch(err => {
                updateStatus("Error al copiar las coordenadas.");
                console.error('Error al copiar: ', err);
            });
    } else {
        updateStatus("No hay coordenadas para copiar.");
    }
}

// Escucha el evento 'DOMContentLoaded' para inicializar el mapa y los botones
document.addEventListener('DOMContentLoaded', () => {
    initMap();

    // Asigna las funciones a los botones
    document.getElementById('btnLocate').addEventListener('click', getLocation);
    document.getElementById('btnClear').addEventListener('click', clearMarker);
    document.getElementById('btnCopy').addEventListener('click', copyCoordinates);
});