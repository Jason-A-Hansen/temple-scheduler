chrome.runtime.onInstalled.addListener(() => {
  console.log('Temple Appointment Finder installed');

  chrome.storage.local.set({
    radius: 10,
    dateRange: 7,
    ordinanceType: 'PROXY_ENDOWMENT',
    gender: 'MALE',
    inclSpouse: false
  });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'searchTemples') {
    handleSearchRequest(request.data)
      .then(sendResponse)
      .catch(error => sendResponse({ error: error.message }));

    return true;
  }
});

async function handleSearchRequest(data) {
  return { success: true };
}
