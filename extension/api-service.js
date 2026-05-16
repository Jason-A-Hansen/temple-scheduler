const TOS_API_BASE = 'https://tos.churchofjesuschrist.org/api/temples';

async function searchSessions(templeId, startDate, endDate, ordinanceType, gender, inclSpouse = true) {
  const url = `${TOS_API_BASE}/appointment/sessions/search`;

  const requestBody = {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    gender: gender,
    actionSource: 'WEB',
    inclSpouse: inclSpouse,
    onlineAvailabilityOnly: true,
    excludePatronList: true,
    appointmentTypes: [ordinanceType],
    templeOrgId: templeId,
    isGuestConfirmation: false
  };

  console.log(`API Request for temple ${templeId}:`, {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    ordinanceType
  });

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody),
      credentials: 'include'
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`API error for temple ${templeId}:`, errorText);
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log(`API Response for temple ${templeId}:`, data);
    const sessions = data.sessions || [];
    console.log(`Extracted ${sessions.length} sessions`);
    return sessions;
  } catch (error) {
    console.error(`Error fetching sessions for temple ${templeId}:`, error);
    throw error;
  }
}

async function searchMultipleTemples(templeIds, startDate, endDate, ordinanceType, gender, inclSpouse = true) {
  const promises = templeIds.map(templeId =>
    searchSessions(templeId, startDate, endDate, ordinanceType, gender, inclSpouse)
      .then(sessions => ({ templeId, sessions, error: null }))
      .catch(error => ({ templeId, sessions: [], error: error.message }))
  );

  const results = await Promise.all(promises);
  return results;
}

function groupSessionsByDate(sessions) {
  const grouped = {};

  sessions.forEach(session => {
    const date = new Date(session.time).toLocaleDateString();

    if (!grouped[date]) {
      grouped[date] = [];
    }

    grouped[date].push(session);
  });

  return grouped;
}

function getAvailableSeatsForDate(sessions, date) {
  const dateStr = new Date(date).toLocaleDateString();
  const dateSessions = sessions.filter(s =>
    new Date(s.time).toLocaleDateString() === dateStr
  );

  return dateSessions.reduce((sum, session) =>
    sum + (session.details?.onlineSeatsAvailable || 0), 0
  );
}
