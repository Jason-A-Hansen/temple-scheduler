chrome.storage.local.get(['selectedSession'], (result) => {
  if (result.selectedSession) {
    const session = result.selectedSession;
    displaySessionBanner(session);
  }
});

function displaySessionBanner(session) {
  const existingBanner = document.getElementById('temple-scheduler-banner');
  if (existingBanner) {
    existingBanner.remove();
  }

  const banner = document.createElement('div');
  banner.id = 'temple-scheduler-banner';

  const content = document.createElement('div');
  content.className = 'temple-scheduler-banner-content';

  const icon = document.createElement('div');
  icon.className = 'temple-scheduler-banner-icon';
  icon.textContent = '📅';

  const details = document.createElement('div');
  details.className = 'temple-scheduler-banner-details';

  const title = document.createElement('div');
  title.className = 'temple-scheduler-banner-title';
  title.textContent = 'Selected Appointment';

  const info = document.createElement('div');
  info.className = 'temple-scheduler-banner-info';
  
  const strong = document.createElement('strong');
  strong.textContent = session.templeName;
  info.appendChild(strong);
  info.appendChild(document.createTextNode(` • ${session.date} at ${session.time}`));

  const meta1 = document.createElement('div');
  meta1.className = 'temple-scheduler-banner-meta';
  meta1.textContent = `${session.ordinance} • ${session.gender} • ${session.patrons}`;

  const meta2 = document.createElement('div');
  meta2.className = 'temple-scheduler-banner-meta';
  meta2.textContent = `${session.seats} available`;

  details.appendChild(title);
  details.appendChild(info);
  details.appendChild(meta1);
  details.appendChild(meta2);

  const closeButton = document.createElement('button');
  closeButton.className = 'temple-scheduler-banner-close';
  closeButton.id = 'temple-scheduler-close';
  closeButton.textContent = '×';
  closeButton.addEventListener('click', () => {
    banner.remove();
    chrome.storage.local.remove(['selectedSession']);
  });

  content.appendChild(icon);
  content.appendChild(details);
  content.appendChild(closeButton);
  banner.appendChild(content);

  document.body.insertBefore(banner, document.body.firstChild);
}
