function toRadians(degrees) {
  return degrees * (Math.PI / 180);
}

function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 3959;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function findNearbyTemples(userLat, userLng, radiusMiles, temples) {
  const templesWithDistance = temples
    .filter(temple => temple.coordinates && temple.status === 'operating')
    .map(temple => ({
      ...temple,
      distance: calculateDistance(
        userLat,
        userLng,
        temple.coordinates.lat,
        temple.coordinates.lng
      )
    }))
    .filter(temple => temple.distance <= radiusMiles)
    .sort((a, b) => a.distance - b.distance);

  return templesWithDistance;
}

function getUserLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      position => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      },
      error => {
        reject(error);
      }
    );
  });
}
