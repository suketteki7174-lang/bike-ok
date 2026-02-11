// Inisialisasi peta
const map = L.map('map').setView([-7.92, 113.75], 14);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

// Variabel tracking
let marker = null;
let routeLine = null;
let pathCoords = [];
let startTime = null;
let watchId = null;
let timer = null;

// Meter ke KM
function meterToKm(meter){
    return (meter / 1000).toFixed(2);
}

// Format waktu hh:mm:ss
function formatTime(seconds){
    const h = String(Math.floor(seconds / 3600)).padStart(2,'0');
    const m = String(Math.floor((seconds % 3600)/60)).padStart(2,'0');
    const s = String(Math.floor(seconds % 60)).padStart(2,'0');
    return `${h}:${m}:${s}`;
}

// Reset tracking
function resetTracking(){
    if(watchId){
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }
    if(timer){
        clearInterval(timer);
        timer = null;
    }

    if(marker) map.removeLayer(marker);
    if(routeLine) map.removeLayer(routeLine);

    pathCoords = [];
    startTime = null;
    marker = null;
    routeLine = null;

    document.getElementById("distance").innerText = "0.00 km";
    document.getElementById("duration").innerText = "00:00:00";
    document.getElementById("speed").innerText = "0.00 km/h";
}

// Start tracking
function startTracking(){
    if(!navigator.geolocation){
        alert("GPS tidak tersedia di perangkat ini");
        return;
    }

    if(!startTime){
        startTime = new Date();
    }

    // Timer durasi
    timer = setInterval(()=>{
        const elapsed = (new Date() - startTime)/1000;
        document.getElementById("duration").innerText = formatTime(elapsed);
    }, 1000);

    // Watch GPS
    watchId = navigator.geolocation.watchPosition(
        position => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            // Marker posisi
            if(!marker){
                marker = L.marker([lat,lng]).addTo(map);
            } else {
                marker.setLatLng([lat,lng]);
            }

            // Simpan rute
            pathCoords.push([lat,lng]);

            if(routeLine) map.removeLayer(routeLine);
            if(pathCoords.length > 1){
                routeLine = L.polyline(pathCoords,{
                    color:"#00ffff",
                    weight:5
                }).addTo(map);
            }

            map.setView([lat,lng],16);

            // Hitung jarak
            let totalDistance = 0;
            for(let i=1;i<pathCoords.length;i++){
                totalDistance += map.distance(pathCoords[i-1], pathCoords[i]);
            }
            document.getElementById("distance").innerText = meterToKm(totalDistance) + " km";

            // Hitung speed
            const elapsed = (new Date() - startTime)/1000;
            const speed = elapsed > 0 ? (totalDistance / elapsed) * 3.6 : 0;
            document.getElementById("speed").innerText = speed.toFixed(2) + " km/h";

        },
        error => { alert("GPS error: "+error.message); },
        { enableHighAccuracy:true, maximumAge:0, timeout:5000 }
    );
}

// Contoh tombol kontrol
document.getElementById("btnStart").onclick = startTracking;
document.getElementById("btnReset").onclick = resetTracking;
