# Debugging the Extension

## Check Console Logs

1. **Open the extension popup**
2. **Right-click** anywhere in the popup
3. **Select "Inspect"** (this opens DevTools for the popup)
4. **Click the "Console" tab**
5. **Try a search** and watch for error messages

## Common Issues

### Issue: "No available appointments found"

**Possible Causes:**

1. **Not logged in to TOS**
   - Solution: Open https://tos.churchofjesuschrist.org/ in a new tab
   - Log in with your Church account
   - Try the extension again

2. **CORS errors** (shows in console as "blocked by CORS policy")
   - The extension should have permission to access tos.churchofjesuschrist.org
   - Check manifest.json has the correct host_permissions
   - Reload the extension

3. **API errors** (401, 403, 500 status codes)
   - 401: Not authenticated - log in to TOS
   - 403: Forbidden - session might be expired
   - 500: Server error - try again later

4. **No temples with appointments**
   - Try expanding your date range
   - Try a different ordinance type
   - Some temples may genuinely have no availability

## Checking API Calls

In the Console tab, look for messages like:
```
Calling TOS API for temple 4012416
Response status: 200
API returned 15 sessions
```

Or error messages like:
```
API error: 401 Unauthorized
Error fetching sessions for temple 4012416
```

## Testing Without the Extension

To verify the TOS API works:

1. Open https://tos.churchofjesuschrist.org/
2. Log in
3. Try to schedule an appointment manually
4. If that works, the extension should work too

## Reload the Extension

After making changes:
1. Go to `chrome://extensions/`
2. Find "Temple Appointment Finder"
3. Click the reload icon (circular arrow)
4. Try again
