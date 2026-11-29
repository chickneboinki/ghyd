# Project import

- [ ] Add live sports browsing and protected playback using an operating provider; Streamed is closed, replacement feed under verification.

- [x] Prevent playback 404 escapes and stale setups on rapid dub/sub switching; browser relay redirect is blocked, provider history stays intact, and teardown is tested. Live Fire Stick/provider playback still needs user verification.

- [x] Add bounded Error 233404 recovery; 15 focused tests pass and browser test video reloads and resumes. Live provider/Fire Stick verification remains blocked by signed-in access.

- [x] Copy current GitHub app and bundled assets without redesigning.
- [x] Connect Cloud schema, viewing profiles, history, and parties.
- [x] Keep username-only signup with immediate confirmation and Google; no email recovery.
- [x] No additional account-profile fields beyond required private username identity.
- [x] Verify 32 tests, desktop/mobile sign-in, live TMDB lookup, and signed-out relay rejection.
- [ ] Existing records and users: blocked by missing CSV/JSON exports, including original user IDs and reachable emails.
- [ ] Signed-in writes, cross-user isolation, and Google flow: blocked by declined test-account access; needs user sign-in.
- [ ] Production playback/cutover: blocked by missing publication and signed-in provider verification.
