// Global State
let selectedHospital = null;
let selectedHospitalLoc = null;
let userLocationPos = null;
let tripActive = false;
let hospitalDataMap = {};
let loggedInDriverId = null;

// DOM Elements - Login
const loginContainer = document.getElementById('loginContainer');
const appContainer = document.getElementById('appContainer');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');

// DOM Elements - App
const timeDisplay = document.getElementById('timeDisplay');
const hospitalSearch = document.getElementById('hospitalSearch');
const searchBtn = document.getElementById('searchBtn');
const hospitalCard = document.getElementById('hospitalCard');
const hospitalNameDisplay = document.getElementById('hospitalNameDisplay');
const hospitalEtaDisplay = document.getElementById('hospitalEtaDisplay');
const startTripBtn = document.getElementById('startTripBtn');
const endTripBtn = document.getElementById('endTripBtn');
const notifyToggle = document.getElementById('notifyToggle');
const statusMessage = document.getElementById('statusMessage');

// Overlay Elements
const tripOverlay = document.getElementById('tripOverlay');
const overlayHospital = document.getElementById('overlayHospital');
const overlayEta = document.getElementById('overlayEta');
const sendingStatus = document.getElementById('sendingStatus');
const sendingText = document.getElementById('sendingText');
const spinner = document.querySelector('.spinner');

// Live Time
function updateTime() {
    const now = new Date();
    timeDisplay.textContent = now.toLocaleTimeString('en-US', { hour12: false });
}
setInterval(updateTime, 1000);
updateTime();

// ==========================================
// AUTHENTICATION LOGIC
// ==========================================

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.textContent = "Authenticating...";
    loginError.className = "status-msg text-primary";
    
    const uName = document.getElementById('username').value;
    const pWord = document.getElementById('password').value;

    try {
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: uName, password: pWord })
        });
        const data = await response.json();
        
        if (data.success) {
            loggedInDriverId = data.user.id;
            
            // Adjust App Title
            const h1 = document.querySelector('.app-header .logo h1');
            h1.innerHTML = `DRIVER: ${data.user.driver_name.toUpperCase()} <span class="badge">ACTIVE</span>`;
            
            // Swap UI
            loginContainer.classList.add('d-none');
            appContainer.classList.remove('d-none');
        } else {
            loginError.textContent = data.message || "Invalid credentials.";
            loginError.className = "status-msg text-danger";
        }
    } catch(err) {
        console.error(err);
        loginError.textContent = "Could not reach server. Is node server.js running locally?";
        loginError.className = "status-msg text-danger";
    }
});

// Hospital Selection Simulation
function selectHospital(name, location) {
    if (tripActive) return;

    selectedHospital = name;
    if (location) selectedHospitalLoc = location;
    
    let optionExists = Array.from(hospitalSearch.options).some(opt => opt.value === name);
    if (!optionExists) {
        const newOpt = document.createElement('option');
        newOpt.value = name;
        newOpt.textContent = name;
        hospitalSearch.appendChild(newOpt);
    }
    hospitalSearch.value = name;

    // Simulate finding ETA
    const simulatedEta = Math.floor(Math.random() * 10) + 5;

    hospitalNameDisplay.textContent = name;
    hospitalEtaDisplay.textContent = `ETA: ~${simulatedEta} mins / ~${(simulatedEta * 0.8).toFixed(1)} km`;

    hospitalCard.classList.remove('d-none');

    // In a real app, we would update the Google Map bounds and add a marker here.
    const mapElement = document.getElementById('map');
    if (mapElement.querySelector('p')) {
        mapElement.querySelector('p').innerHTML = `Routing to: <strong>${name}</strong><br><small>(Google Maps API Key required for visual map)</small>`;
        mapElement.style.border = "2px solid var(--primary)";
    }
}

// Refresh Location Button Handler
searchBtn.addEventListener('click', () => {
    if (typeof locateAndSearchHospitals === 'function') {
        locateAndSearchHospitals();
    }
});

// Dropdown select handler
hospitalSearch.addEventListener('change', (e) => {
    const val = e.target.value;
    if (val && hospitalDataMap[val]) {
        selectHospital(val, hospitalDataMap[val]);
    } else {
        hospitalCard.classList.add('d-none');
        selectedHospital = null;
        selectedHospitalLoc = null;
    }
});

// "Start Trip" Button
startTripBtn.addEventListener('click', async () => {
    // 1. Mandatory Form Validation
    const form = document.getElementById('patientForm');
    if (!form.reportValidity()) {
        return; // Stops here and prompts user to fill required fields
    }

    if (!selectedHospital || !selectedHospitalLoc || !userLocationPos) {
        statusMessage.textContent = "Please select a destination hospital first.";
        statusMessage.className = "status-msg text-danger";

        hospitalSearch.parentElement.style.animation = "bounce 0.3s";
        setTimeout(() => hospitalSearch.parentElement.style.animation = "", 300);
        return;
    }

    tripActive = true;
    statusMessage.textContent = "Calculating route...";
    statusMessage.className = "status-msg";

    // 2. Hide old map markers
    hospitalMarkers.forEach(m => m.map = null);
    if (userMarker) userMarker.map = null;

    // 3. Plot Directions on Embedded Map
    try {
        const { DirectionsService, DirectionsRenderer } = await google.maps.importLibrary("routes");
        if (!directionsService) {
            directionsService = new DirectionsService();
            directionsRenderer = new DirectionsRenderer();
            directionsRenderer.setMap(map);
        }

        const request = {
            origin: userLocationPos,
            destination: selectedHospitalLoc,
            travelMode: 'DRIVING'
        };

        directionsService.route(request, (result, status) => {
            if (status == 'OK') {
                directionsRenderer.setDirections(result);
                statusMessage.textContent = "Route generated. En route!";
                statusMessage.className = "status-msg text-success";
            } else {
                statusMessage.textContent = "Could not calculate route: " + status;
            }
        });
    } catch(e) {
        console.error("Routing error:", e);
    }

    // 4. Format Patient Message
    const pName = document.getElementById('patientName').value;
    const pCond = document.getElementById('patientCondition').value;
    const pTemp = document.getElementById('vitalTemp').value;
    const pBP = document.getElementById('vitalBP').value;
    const pWeight = document.getElementById('vitalWeight').value;
    
    // URL Encode the message properly for mailto/sms
    const message = `🚨 E-Ambulance Alert!\nDestination: ${selectedHospital}\nPatient: ${pName}\nCondition: ${pCond}\nVitals: Temp ${pTemp}°C, BP ${pBP}, Weight ${pWeight}kg.`;

    // 5. Send Data to MySQL Database via Backend Server
    try {
        const tripData = {
            driver_id: loggedInDriverId,
            patient_name: pName,
            condition_problem: pCond,
            temperature: pTemp,
            blood_pressure: pBP,
            weight: pWeight,
            destination_hospital: selectedHospital,
            start_location_lat: userLocationPos.lat,
            start_location_lng: userLocationPos.lng
        };

        const response = await fetch('http://localhost:3000/api/trips', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(tripData)
        });

        const dbResult = await response.json();
        if(dbResult.success) {
            console.log("Saved to database! Trip ID:", dbResult.trip_id);
        } else {
            console.error("Database Error:", dbResult);
        }
    } catch (dbError) {
        console.warn("Could not reach the Node.js backend to save to MySQL. Is server.js running?", dbError);
    }

    // 5. Send Email/SMS natively if toggled
    if (notifyToggle.checked) {
        // We use a mailto link which works safely across desktop and mobile natively 
        // to pre-fill the dummy hospital dispatch email with patient info
        let dispatchEmail = 'hospital_dispatch@example.com';
        try {
            const emailResp = await fetch('http://localhost:3000/api/dummy-hospital');
            const emailData = await emailResp.json();
            if (emailData.success && emailData.data && emailData.data.email) {
                dispatchEmail = emailData.data.email;
            }
        } catch (e) {
            console.warn("Could not fetch dummy hospital email, using default", e);
        }
        window.open(`mailto:${dispatchEmail}?subject=Incoming Patient Alert&body=${encodeURIComponent(message)}`, '_blank');
    }

    // 6. Navigate to Actual Google Maps App/Site for Turn-By-Turn
    const destLat = typeof selectedHospitalLoc.lat === 'function' ? selectedHospitalLoc.lat() : selectedHospitalLoc.lat;
    const destLng = typeof selectedHospitalLoc.lng === 'function' ? selectedHospitalLoc.lng() : selectedHospitalLoc.lng;
    
    const gmapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLocationPos.lat},${userLocationPos.lng}&destination=${destLat},${destLng}&travelmode=driving`;
    
    setTimeout(() => {
        window.open(gmapsUrl, '_blank');
    }, 1000);

    // Toggle UI State
    startTripBtn.classList.add('d-none');
    endTripBtn.classList.remove('d-none');
    document.querySelector('.toggle-container').style.opacity = "0.5";
    notifyToggle.disabled = true;
});

// End Trip Button
endTripBtn.addEventListener('click', () => {
    const confirmEnd = confirm("Confirm arrival at hospital and end trip?");
    if (confirmEnd) {
        location.reload(); // Hard reset for next emergency
    }
});

function resetApp() {
    tripActive = false;
    selectedHospital = null;

    document.getElementById('patientForm').reset();
    hospitalSearch.value = "";
    hospitalCard.classList.add('d-none');

    startTripBtn.classList.remove('d-none');
    endTripBtn.classList.add('d-none');
    document.querySelector('.toggle-container').style.opacity = "1";
    notifyToggle.disabled = false;

    const mapElement = document.getElementById('map');
    if (mapElement.querySelector('p')) {
        mapElement.querySelector('p').innerHTML = `Map will render here when Google API key is active`;
        mapElement.style.border = "none";
    }

    sendingText.style.color = "";
    alert("Trip ended. Application reset for next emergency.");
}

// ==========================================
// GOOGLE MAPS API INITIALIZATION STUB
// ==========================================

let map;
let userMarker;
let hospitalMarkers = []; // Array to store hospital markers
let directionsService;
let directionsRenderer;

async function initMap() {
    // 1. Initialize Map with modern mapId required for Advanced Markers
    const { Map } = await google.maps.importLibrary("maps");
    
    map = new Map(document.getElementById("map"), {
        center: { lat: 20.5937, lng: 78.9629 }, // Default Center
        zoom: 13,
        mapId: "DEMO_MAP_ID" // Required for AdvancedMarkerElement
    });

    locateAndSearchHospitals();
}

function locateAndSearchHospitals() {
    hospitalSearch.innerHTML = '<option value="">Detecting your location...</option>';
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const pos = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                };
                userLocationPos = pos;
                
                map.setCenter(pos);
                map.setZoom(14);
                
                if (userMarker) userMarker.map = null;
                
                const { AdvancedMarkerElement, PinElement } = await google.maps.importLibrary("marker");
                
                const pinBg = new PinElement({ background: "#3b82f6", borderColor: "#1d4ed8", glyphColor: "white" });
                
                userMarker = new AdvancedMarkerElement({
                    position: pos,
                    map: map,
                    title: "Your Location",
                    content: pinBg.element
                });

                searchNearbyHospitals(pos);
            },
            () => {
                handleLocationError(true);
            }
        );
    } else {
        handleLocationError(false); // Browser doesn't support geolocation
    }
}

async function searchNearbyHospitals(location) {
    hospitalSearch.innerHTML = '<option value="">Searching for nearby hospitals...</option>';
    
    // Clear datamaps and markers
    hospitalDataMap = {};
    hospitalMarkers.forEach(m => m.map = null);
    hospitalMarkers = [];

    const { Place } = await google.maps.importLibrary("places");
    const { AdvancedMarkerElement, PinElement } = await google.maps.importLibrary("marker");

    try {
        const request = {
            fields: ['displayName', 'location', 'formattedAddress'],
            locationRestriction: {
                center: location,
                radius: 10000, // 10km radius
            },
            includedPrimaryTypes: ['hospital'],
            maxResultCount: 5 // Limit to top 5 closest
        };

        const { places } = await Place.searchNearby(request);

        if (places && places.length > 0) {
            hospitalSearch.innerHTML = '<option value="">Select a nearby hospital...</option>';
            
            places.forEach((place) => {
                const name = place.displayName;
                const option = document.createElement('option');
                option.value = name;
                option.textContent = name + (place.formattedAddress ? ` (${place.formattedAddress})` : '');
                hospitalSearch.appendChild(option);

                // Add marker to the map
                if (place.location) {
                    hospitalDataMap[name] = place.location;
                    
                    const pinBg = new PinElement({ background: "#ef4444", borderColor: "#b91c1c", glyphColor: "white" });
                    
                    const marker = new AdvancedMarkerElement({
                        map: map,
                        position: place.location,
                        title: name,
                        content: pinBg.element
                    });
                    hospitalMarkers.push(marker);

                    const infoWindow = new google.maps.InfoWindow({
                        content: `<strong>${name}</strong><br>${place.formattedAddress || ''}`
                    });
                    
                    marker.addListener("click", () => {
                        infoWindow.open(map, marker);
                        hospitalSearch.value = name;
                        selectHospital(name, place.location);
                    });
                }
            });
        } else {
            hospitalSearch.innerHTML = '<option value="">No hospitals found nearby</option>';
        }

        // ===============================================
        // ADD DUMMY HOSPITAL TO DROPDOWN & MAP
        // ===============================================
        try {
            const emailResp = await fetch('http://localhost:3000/api/dummy-hospital');
            const emailData = await emailResp.json();
            if (emailData.success && emailData.data) {
                const dummy = emailData.data;
                const dName = dummy.hospital_name || 'My Dummy Hospital';
                const dLat = Number(dummy.latitude);
                const dLng = Number(dummy.longitude);
                
                // If the dropdown was empty, wipe the "No hospitals found" message
                if (!places || places.length === 0) {
                    hospitalSearch.innerHTML = '<option value="">Select a nearby hospital...</option>';
                }

                const option = document.createElement('option');
                option.value = dName;
                option.textContent = dName + (dummy.address ? ` (${dummy.address})` : '');
                hospitalSearch.appendChild(option);
                
                const locObj = { lat: dLat, lng: dLng };
                hospitalDataMap[dName] = locObj;
                
                const pinBg = new PinElement({ background: "#10b981", borderColor: "#047857", glyphColor: "white" }); // Green
                
                const marker = new AdvancedMarkerElement({
                    map: map,
                    position: locObj,
                    title: dName,
                    content: pinBg.element
                });
                hospitalMarkers.push(marker);

                const infoWindow = new google.maps.InfoWindow({
                    content: `<strong>${dName}</strong><br>${dummy.address || ''}<br><small>(Dummy Dispatch Hospital)</small>`
                });
                
                marker.addListener("click", () => {
                    infoWindow.open(map, marker);
                    hospitalSearch.value = dName;
                    selectHospital(dName, locObj);
                });
            }
        } catch (e) {
            console.error("Could not fetch dummy hospital for map", e);
        }

    } catch (e) {
        console.error("Places API search failed:", e);
        hospitalSearch.innerHTML = `<option value="">Error: ${e.message}</option>`;
    }
}

function handleLocationError(browserHasGeolocation) {
    hospitalSearch.innerHTML = '<option value="">Location access denied.</option>';
    alert(
        browserHasGeolocation
            ? "Error: The Geolocation service failed. Please allow location access."
            : "Error: Your browser doesn't support geolocation."
    );
}

window.initMap = initMap;
