# Project import

- [x] Replace incompatible sports embeds with Red Bull TV and FUEL TV direct channels; browser checks show moving video on both, clean switching, and no runtime errors. Signed-in page/device verification remains blocked by unavailable user session.

- [x] Recover failed sports configuration requests with two bounded binary retries and DNS failover; 25 focused tests pass. Report provider refusal instead of silently showing black.
- [x] Restore actual sports video using public broadcaster channels instead of incompatible PPV embeds; redirect isolation remains intact and full match coverage is not claimed.

- [x] Fix sports schedule loading with a validated browser fallback; 15 focused tests pass and real browser recovery returns 51 events. Signed-in device playback remains blocked by unavailable session access.

- [x] Add live sports guide, sports-only channels, filters, and protected stream selection using PPV; real feed returned 51 events, and 22 focused tests pass.
- [ ] Verify signed-in sports playback on the user's device: blocked by unavailable user session and previously declined test-account access.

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
