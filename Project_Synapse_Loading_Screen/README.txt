PROJECT SYNAPSE - SERVER LOADING SCREEN
======================================

Your server already uses this loading URL:
https://binsalamis-lab.github.io/hl2rp-loading/

INSTALL
1. Extract the archive.
2. Open https://github.com/binsalamis-lab/hl2rp-loading
3. Use Add file > Upload files on the branch that currently publishes GitHub Pages. Upload the extracted files and the backgrounds folder as-is (not the ZIP). Overwrite index.html if prompted, keeping the folder structure. Commit the changes.
4. Wait for GitHub Pages to publish. Open the existing loading URL and reconnect to the GMod server.

There is no change needed to server.cfg, no new addon or Workshop content, and no server-side script. If the site is still cached, wait for Pages to finish deploying and reconnect.

FEATURES
- Six supplied scenes in a randomized starting order, with soft blur, light darkening and a 1.25-second crossfade approximately every 9 seconds. Reduced-motion mode keeps the starting image still.
- The joining player's public Steam nickname and avatar above the middle of the screen.
- Live server/map/status/download filenames and actual remaining file counts where GMod provides them. The progress line is indeterminate, not a fictional loading percentage.
- Supplied Triage at Dawn / Path of Borealis remix compressed to OGG (MP3 fallback) and looped at 45% of the player's in-game music volume. The music toggle also handles a browser that blocks autoplay.

PROFILE LOOKUP
The page uses the public Snazzah Steam profile endpoint:
https://api.snaz.in/v2/steam/user-profile/{steamid}
This sends the joining player's public SteamID64 to that third-party service. The page reads only the displayed username and avatar URL from its response. No API key, account credentials or authentication tokens are used. If the lookup is unavailable, the page displays the Steam ID and a neutral avatar. You can disable the lookup by setting LOADING_PROFILE_ENDPOINT to "" in profile-config.js.

ARTWORK / AUDIO
All supplied images are included without modification; slight blur is applied by the page. Original filenames:
1. the_xyctherix_gang_of_city_17_by_xiloxiao_d8tef5j-pre.jpg
2. up_there_by_robogineer_dbcklvd-pre.jpg
3. _sfm_the_last_stand_by_nemtieleathetrue_das4iiv-fullview.jpg
4. might_is_right_by_lemoncupcakesfm_da3h7ie-pre.jpg
5. _sfm_hl2_enough__by_filipkosarting_dlq1nwy-pre.jpg
6. _hl2_sfm_overwatch_containment_team_by_coffeedyce_dg93ece-pre.jpg
Music: Half-Life_2_-_Triage_at_Dawn_Remix_Path_of_Borealis.wav (user-provided, encoded to OGG/MP3).
Because GitHub Pages is public, only upload assets you have permission to host.

VALIDATION
The page was rendered in a local browser at 1600x900. JavaScript syntax and mocked GMod callbacks, profile success/failure, audio control and slideshow transitions were tested. The third-party live API and actual joining behavior in Garry's Mod were not verified.
