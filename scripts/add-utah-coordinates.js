const fs = require('fs');

const utahTempleCoordinates = {
  'Logan Utah Temple': { lat: 41.7369, lng: -111.8339 },
  'Ogden Utah Temple': { lat: 41.2272, lng: -111.9797 },
  'St. George Utah Temple': { lat: 37.1041, lng: -113.5839 },
  'Provo Utah Temple': { lat: 40.2444, lng: -111.6472 },
  'Mount Timpanogos Utah Temple': { lat: 40.4778, lng: -111.7856 },
  'Bountiful Utah Temple': { lat: 40.8828, lng: -111.8817 },
  'Jordan River Utah Temple': { lat: 40.5619, lng: -111.9925 },
  'Draper Utah Temple': { lat: 40.4969, lng: -111.8847 },
  'Oquirrh Mountain Utah Temple': { lat: 40.5236, lng: -112.0011 },
  'Brigham City Utah Temple': { lat: 41.5100, lng: -112.0153 },
  'Payson Utah Temple': { lat: 40.0289, lng: -111.7325 },
  'Provo City Center Temple': { lat: 40.2338, lng: -111.6585 },
  'Saratoga Springs Utah Temple': { lat: 40.3491, lng: -111.9008 },
  'Layton Utah Temple': { lat: 41.0839, lng: -111.9611 },
  'Red Cliffs Utah Temple': { lat: 37.0964, lng: -113.6111 },
  'Deseret Peak Utah Temple': { lat: 40.5372, lng: -112.2986 },
  'Orem Utah Temple': { lat: 40.2778, lng: -111.6958 },
  'Taylorsville Utah Temple': { lat: 40.6675, lng: -111.9386 },
  'Syracuse Utah Temple': { lat: 41.0892, lng: -112.0644 },
  'Lindon Utah Temple': { lat: 40.3433, lng: -111.7208 },
  'Salt Lake Temple': { lat: 40.7704, lng: -111.8922 }
};

const temples = JSON.parse(fs.readFileSync('data/temples.json', 'utf8'));

let addedCount = 0;
temples.forEach(temple => {
  if (utahTempleCoordinates[temple.name] && !temple.coordinates) {
    temple.coordinates = utahTempleCoordinates[temple.name];
    addedCount++;
    console.log('Added coordinates for:', temple.name);
  }
});

fs.writeFileSync('data/temples.json', JSON.stringify(temples, null, 2));
fs.writeFileSync('extension/data/temples.json', JSON.stringify(temples, null, 2));

console.log(`\nAdded coordinates for ${addedCount} temples`);

const operating = temples.filter(t => t.status === 'operating' && t.coordinates);
console.log(`Total operating temples with coordinates: ${operating.length}`);
