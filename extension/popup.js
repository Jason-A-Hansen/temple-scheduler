let templesData = [];
let selectedDates = [];

document.addEventListener('DOMContentLoaded', async () => {
  await loadTemplesData();
  setupEventListeners();
  loadSavedSettings();
  initializeDatePicker();
  updatePatronLabels();
});

async function loadTemplesData() {
  try {
    const response = await fetch(chrome.runtime.getURL('data/temples.json'));
    templesData = await response.json();
  } catch (error) {
    console.error('Error loading temples data:', error);
    showError('Failed to load temple data. Please try again.');
  }
}

function setupEventListeners() {
  document.getElementById('date-picker').addEventListener('change', handleDateSelect);
  document.getElementById('date-picker-btn').addEventListener('click', () => {
    document.getElementById('date-picker').showPicker();
  });
  document.getElementById('search-btn').addEventListener('click', handleSearch);
  document.getElementById('back-btn').addEventListener('click', showSearchSection);
  document.getElementById('retry-btn').addEventListener('click', showSearchSection);
  document.getElementById('ordinance-type').addEventListener('change', handleOrdinanceChange);
  document.getElementById('gender').addEventListener('change', updatePatronLabels);
  document.getElementById('incl-spouse').addEventListener('change', updatePatronLabels);
  document.getElementById('patron-count').addEventListener('input', updatePatronLabels);
  document.getElementById('male-patron-count').addEventListener('input', updatePatronLabels);
  document.getElementById('female-patron-count').addEventListener('input', updatePatronLabels);
}

function handleOrdinanceChange() {
  const ordinanceType = document.getElementById('ordinance-type').value;
  const isInitiatory = ordinanceType === 'PROXY_INITIATORY';

  document.getElementById('patron-count-group').classList.toggle('hidden', isInitiatory);
  document.getElementById('initiatory-patrons-group').classList.toggle('hidden', !isInitiatory);

  updatePatronLabels();
}

function updatePatronLabels() {
  const ordinanceType = document.getElementById('ordinance-type').value;
  const isInitiatory = ordinanceType === 'PROXY_INITIATORY';

  if (isInitiatory) {
    const gender = document.getElementById('gender').value;
    const inclSpouse = document.getElementById('incl-spouse').checked;
    const malePatronCount = parseInt(document.getElementById('male-patron-count').value) || 0;
    const femalePatronCount = parseInt(document.getElementById('female-patron-count').value) || 0;

    const userIsMale = gender === 'MALE';
    const maleTotal = malePatronCount + (userIsMale ? 1 : 0) + (inclSpouse && !userIsMale ? 1 : 0);
    const femaleTotal = femalePatronCount + (!userIsMale ? 1 : 0) + (inclSpouse && userIsMale ? 1 : 0);

    document.getElementById('male-patron-label').textContent = `Male (${maleTotal} total):`;
    document.getElementById('female-patron-label').textContent = `Female (${femaleTotal} total):`;
  } else {
    const patronCount = parseInt(document.getElementById('patron-count').value) || 1;
    const inclSpouse = document.getElementById('incl-spouse').checked;
    const total = patronCount + (inclSpouse ? 1 : 0);

    document.getElementById('patron-count-label').textContent = `Number of Patrons (total: ${total}):`;
  }
}

function initializeDatePicker() {
  const datePicker = document.getElementById('date-picker');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  datePicker.min = today.toISOString().split('T')[0];

  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 60);
  datePicker.max = maxDate.toISOString().split('T')[0];

  addSelectedDate(today);
}

function handleDateSelect(e) {
  const dateStr = e.target.value;
  if (dateStr) {
    const date = new Date(dateStr + 'T12:00:00');
    addSelectedDate(date);
    e.target.value = '';
  }
}

function addSelectedDate(date) {
  const dateStr = date.toISOString().split('T')[0];

  if (selectedDates.some(d => d.toISOString().split('T')[0] === dateStr)) {
    return;
  }

  selectedDates.push(date);
  selectedDates.sort((a, b) => a - b);
  renderSelectedDates();
}

function removeSelectedDate(dateStr) {
  selectedDates = selectedDates.filter(d => d.toISOString().split('T')[0] !== dateStr);
  renderSelectedDates();
}

function renderSelectedDates() {
  const container = document.getElementById('selected-dates');

  if (selectedDates.length === 0) {
    container.innerHTML = '<div style="color: #999; font-size: 12px; padding: 4px;">No dates selected</div>';
    return;
  }

  container.innerHTML = '';

  selectedDates.forEach(date => {
    const dateStr = date.toISOString().split('T')[0];
    const displayDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    const tag = document.createElement('div');
    tag.className = 'date-tag';
    tag.textContent = displayDate + ' ';

    const removeBtn = document.createElement('span');
    removeBtn.className = 'date-tag-remove';
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => removeSelectedDate(dateStr));

    tag.appendChild(removeBtn);
    container.appendChild(tag);
  });
}

function loadSavedSettings() {
  chrome.storage.local.get(['radius', 'patronCount', 'malePatronCount', 'femalePatronCount', 'ordinanceType', 'gender', 'inclSpouse'], (result) => {
    if (result.radius) document.getElementById('radius').value = result.radius;
    if (result.patronCount) document.getElementById('patron-count').value = result.patronCount;
    if (result.malePatronCount) document.getElementById('male-patron-count').value = result.malePatronCount;
    if (result.femalePatronCount) document.getElementById('female-patron-count').value = result.femalePatronCount;
    if (result.ordinanceType) {
      document.getElementById('ordinance-type').value = result.ordinanceType;
      handleOrdinanceChange();
    }
    if (result.gender) document.getElementById('gender').value = result.gender;
    if (result.inclSpouse !== undefined) document.getElementById('incl-spouse').checked = result.inclSpouse;

    updatePatronLabels();
  });
}

function saveSettings() {
  const settings = {
    radius: document.getElementById('radius').value,
    patronCount: document.getElementById('patron-count').value,
    malePatronCount: document.getElementById('male-patron-count').value,
    femalePatronCount: document.getElementById('female-patron-count').value,
    ordinanceType: document.getElementById('ordinance-type').value,
    gender: document.getElementById('gender').value,
    inclSpouse: document.getElementById('incl-spouse').checked
  };

  chrome.storage.local.set(settings);
}

function getSelectedTimeFilters() {
  const checkboxes = document.querySelectorAll('.time-filter:checked');
  return Array.from(checkboxes).map(cb => cb.value);
}

async function handleSearch() {
  try {
    saveSettings();

    if (selectedDates.length === 0) {
      showError('Please select at least one date to search.');
      return;
    }

    const timeFilters = getSelectedTimeFilters();
    if (timeFilters.length === 0) {
      showError('Please select at least one time of day.');
      return;
    }

    showLoading();
    const userLocation = await getUserLocation();

    const radius = parseInt(document.getElementById('radius').value);
    const ordinanceType = document.getElementById('ordinance-type').value;
    const isInitiatory = ordinanceType === 'PROXY_INITIATORY';

    const patronCount = parseInt(document.getElementById('patron-count').value);
    const gender = document.getElementById('gender').value;
    const inclSpouse = document.getElementById('incl-spouse').checked;

    let malePatronCount, femalePatronCount;
    if (isInitiatory) {
      const maleInput = parseInt(document.getElementById('male-patron-count').value) || 0;
      const femaleInput = parseInt(document.getElementById('female-patron-count').value) || 0;
      const userIsMale = gender === 'MALE';

      malePatronCount = maleInput + (userIsMale ? 1 : 0) + (inclSpouse && !userIsMale ? 1 : 0);
      femalePatronCount = femaleInput + (!userIsMale ? 1 : 0) + (inclSpouse && userIsMale ? 1 : 0);
    }

    const nearbyTemples = findNearbyTemples(userLocation.lat, userLocation.lng, radius, templesData);

    if (nearbyTemples.length === 0) {
      showError(`No operating temples found within ${radius} miles of your location.`);
      return;
    }

    const results = [];
    let completed = 0;

    for (const temple of nearbyTemples) {
      let allSessions = [];

      for (const date of selectedDates) {
        try {
          const startDate = new Date(date);
          startDate.setHours(0, 0, 0, 0);

          const endDate = new Date(date);
          endDate.setDate(endDate.getDate() + 1);
          endDate.setHours(0, 0, 0, 0);

          console.log(`Searching ${temple.name} for date:`, date, 'Start:', startDate, 'End:', endDate);

          const sessions = await searchSessions(
            temple.tosId,
            startDate,
            endDate,
            ordinanceType,
            gender,
            inclSpouse
          );

          allSessions = allSessions.concat(sessions);
        } catch (error) {
          console.error(`Error searching ${temple.name} for ${date}:`, error);
        }
      }

      console.log(`${temple.name}: Found ${allSessions.length} total sessions`);
      const filteredSessions = filterSessionsByTime(
        allSessions,
        timeFilters,
        isInitiatory ? { male: malePatronCount, female: femalePatronCount } : patronCount,
        gender,
        inclSpouse
      );
      console.log(`${temple.name}: After filtering, ${filteredSessions.length} sessions`);

      results.push({
        temple,
        sessions: filteredSessions,
        error: null
      });

      completed++;
      updateProgress(completed, nearbyTemples.length);

      await new Promise(resolve => setTimeout(resolve, 100));
    }

    displayResults(
      results,
      timeFilters,
      gender,
      inclSpouse,
      isInitiatory ? { male: malePatronCount, female: femalePatronCount } : patronCount,
      ordinanceType
    );
  } catch (error) {
    console.error('Search error:', error);
    showError(error.message || 'An error occurred while searching. Please try again.');
  }
}

function filterSessionsByTime(sessions, timeFilters, minPatrons = 1, gender = 'MALE', inclSpouse = false) {
  console.log('Filtering sessions with time filters:', timeFilters, 'minPatrons:', minPatrons);

  const timeFiltered = sessions.filter(session => {
    const sessionDate = new Date(session.time);
    const hour = sessionDate.getHours();

    for (const filter of timeFilters) {
      if (filter === 'morning' && hour >= 6 && hour < 12) return true;
      if (filter === 'afternoon' && hour >= 12 && hour < 18) return true;
      if (filter === 'evening' && hour >= 18 && hour < 24) return true;
    }

    return false;
  });

  console.log(`Time filter: ${sessions.length} -> ${timeFiltered.length} sessions`);

  const seatsFiltered = timeFiltered.filter(session => {
    if (session.appointmentType === 'PROXY_ENDOWMENT') {
      const patronCount = typeof minPatrons === 'object' ? minPatrons.male : minPatrons;
      const availableSeats = session.details?.remainingOnlineSeatsAvailable || 0;
      return availableSeats >= patronCount;
    } else if (session.appointmentType === 'PROXY_INITIATORY') {
      const maleSeats = session.details?.maleSeatsAvailable || 0;
      const femaleSeats = session.details?.femaleSeatsAvailable || 0;

      if (typeof minPatrons === 'object') {
        return maleSeats >= minPatrons.male && femaleSeats >= minPatrons.female;
      } else {
        if (inclSpouse) {
          return maleSeats >= minPatrons && femaleSeats >= minPatrons;
        } else {
          const primarySeats = gender === 'MALE' ? maleSeats : femaleSeats;
          return primarySeats >= minPatrons;
        }
      }
    } else {
      const patronCount = typeof minPatrons === 'object' ? minPatrons.male : minPatrons;
      const availableSeats = session.details?.seatsAvailable || 0;
      return availableSeats >= patronCount;
    }
  });

  console.log(`Seats filter (min ${JSON.stringify(minPatrons)}): ${timeFiltered.length} -> ${seatsFiltered.length} sessions`);

  if (seatsFiltered.length > 0) {
    console.log('Sample session:', seatsFiltered[0]);
  }

  return seatsFiltered;
}

function updateProgress(completed, total) {
  const progressText = document.getElementById('progress-text');
  progressText.textContent = `${completed} / ${total} temples searched`;
}

function displayResults(results, timeFilters, gender, inclSpouse, patronCount, ordinanceType) {
  const container = document.getElementById('results-container');
  container.innerHTML = '';

  const resultsWithAvailability = results.filter(r => r.sessions && r.sessions.length > 0);
  const resultsWithErrors = results.filter(r => r.error);

  if (resultsWithAvailability.length === 0) {
    let message = 'No available appointments found for the selected dates and times.';

    if (resultsWithErrors.length === results.length) {
      message = 'Unable to check appointments. Please make sure you are logged in to tos.churchofjesuschrist.org and try again.';
    }

    container.innerHTML = `<div class="no-availability">${message}</div>`;
    showResultsSection();
    return;
  }

  resultsWithAvailability.forEach(result => {
    const card = createTempleCard(result, gender, inclSpouse, patronCount, ordinanceType);
    container.appendChild(card);
  });

  showResultsSection();
}

function createTempleCard(result, gender = 'MALE', inclSpouse = false, patronCount = 1, ordinanceType = 'PROXY_ENDOWMENT') {
  const { temple, sessions } = result;

  const card = document.createElement('div');
  card.className = 'temple-card';

  const header = document.createElement('div');
  header.className = 'temple-header';

  const name = document.createElement('div');
  name.className = 'temple-name';
  name.textContent = temple.name;

  const distance = document.createElement('div');
  distance.className = 'temple-distance';
  distance.textContent = `${temple.distance.toFixed(1)} mi`;

  header.appendChild(name);
  header.appendChild(distance);

  const location = document.createElement('div');
  location.className = 'temple-location';
  location.textContent = temple.location;

  card.appendChild(header);
  card.appendChild(location);

  const sessionsList = document.createElement('div');
  sessionsList.className = 'sessions-list';

  sessions.sort((a, b) => new Date(a.time) - new Date(b.time));

  sessions.forEach(session => {
    const sessionItem = document.createElement('div');
    sessionItem.className = 'session-item';

    const sessionDate = new Date(session.time);
    const dateStr = sessionDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    const timeStr = sessionDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });

    const dateTimeLabel = document.createElement('div');
    dateTimeLabel.className = 'session-datetime';
    dateTimeLabel.textContent = `${dateStr} at ${timeStr}`;

    const seatsLabel = document.createElement('div');
    seatsLabel.className = 'session-seats';

    let seatText = '';
    if (session.appointmentType === 'PROXY_ENDOWMENT') {
      const seats = session.details?.remainingOnlineSeatsAvailable || 0;
      seatText = `${seats} seat${seats !== 1 ? 's' : ''}`;
    } else if (session.appointmentType === 'PROXY_INITIATORY') {
      const maleSeats = session.details?.maleSeatsAvailable || 0;
      const femaleSeats = session.details?.femaleSeatsAvailable || 0;

      if (typeof patronCount === 'object') {
        seatText = `${maleSeats}M / ${femaleSeats}F`;
      } else {
        if (inclSpouse) {
          const seats = Math.min(maleSeats, femaleSeats);
          seatText = `${seats} seat${seats !== 1 ? 's' : ''}`;
        } else {
          const seats = gender === 'MALE' ? maleSeats : femaleSeats;
          seatText = `${seats} seat${seats !== 1 ? 's' : ''}`;
        }
      }
    } else {
      const seats = session.details?.seatsAvailable || 0;
      seatText = `${seats} seat${seats !== 1 ? 's' : ''}`;
    }

    seatsLabel.textContent = seatText;

    sessionItem.addEventListener('click', () => {
      openTOSBookingPage(temple, sessionDate, session.appointmentType, seatText, gender, inclSpouse, patronCount);
    });

    sessionItem.appendChild(dateTimeLabel);
    sessionItem.appendChild(seatsLabel);
    sessionsList.appendChild(sessionItem);
  });

  card.appendChild(sessionsList);

  return card;
}

function openTOSBookingPage(temple, sessionDate, ordinanceType, sessionDetails, gender, inclSpouse, patronCount) {
  const dateStr = sessionDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
  const timeStr = sessionDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  const ordinanceNames = {
    'PROXY_ENDOWMENT': 'Proxy Endowment',
    'PROXY_BAPTISM': 'Proxy Baptism',
    'PROXY_SEALING': 'Proxy Sealing',
    'PROXY_INITIATORY': 'Proxy Initiatory'
  };

  let patronInfo = '';
  if (ordinanceType === 'PROXY_INITIATORY' && typeof patronCount === 'object') {
    patronInfo = `${patronCount.male} Male, ${patronCount.female} Female`;
  } else {
    const count = typeof patronCount === 'object' ? patronCount.male : patronCount;
    const total = count + (inclSpouse ? 1 : 0);
    patronInfo = `${total} patron${total !== 1 ? 's' : ''}`;
    if (inclSpouse) {
      patronInfo += ' (including spouse)';
    }
  }

  const sessionData = {
    templeName: temple.name,
    location: temple.location,
    date: dateStr,
    time: timeStr,
    ordinance: ordinanceNames[ordinanceType] || ordinanceType,
    seats: sessionDetails,
    patrons: patronInfo,
    gender: gender === 'MALE' ? 'Male' : 'Female'
  };

  chrome.storage.local.set({ selectedSession: sessionData }, () => {
    const url = `https://tos.churchofjesuschrist.org/`;
    chrome.tabs.create({ url });
  });
}

function showSection(sectionId) {
  document.querySelectorAll('.section').forEach(section => {
    section.classList.add('hidden');
  });

  document.getElementById(sectionId).classList.remove('hidden');
}

function showSearchSection() {
  showSection('search-section');
}

function showLoading() {
  showSection('loading-section');
  updateProgress(0, 0);
}

function showResultsSection() {
  showSection('results-section');
}

function showError(message) {
  document.getElementById('error-text').textContent = message;
  showSection('error-section');
}
