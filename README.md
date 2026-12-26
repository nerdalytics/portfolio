# Applied AI and game development

[View the portfolio](https://nerdalytics.github.io/portfolio/)

Kestrel is a character motion experiment in Godot and Blender. Turn the knight with the arrow keys or a horizontal drag. Compare the moving deck with the low beam, then read the courier rig test.

## Other projects

- [Project MOBA](https://nerdalytics.github.io/portfolio/#project-moba) is a private multiplayer prototype. The Kestrel pilot is planned.
- [Pred Matchup](https://nerdalytics.github.io/pred-matchup/) helps Predecessor players plan a draft and compare item swaps. The [patch archive](https://nerdalytics.github.io/pred-matchup/patches.html) shows [where recorded values disagree](https://github.com/nerdalytics/pred-matchup/blob/main/data/continuity.md).
- [cc-mods](https://github.com/nerdalytics/cc-mods) adds configurable gauges and developer tools to Claude Code.
- [Beacon](https://nerdalytics.github.io/portfolio/#beacon) tracks reactive state in Node.js.

## Run locally

Serve the repository root with `python3 -m http.server 8000` and open [localhost:8000](http://localhost:8000/). The site uses relative paths and needs no build or third-party services. GitHub Pages serves the root of `main`.

## What the recordings show

The turntable uses 24 Blender renders of one running pose at 15-degree intervals. The silent videos show Kestrel lab trials with matching camera and timing for each pair. The moving deck changes pairs at 4 and 8 seconds. The beam clip replays the approach at quarter speed after 3.33 seconds.

The table reports sampled endpoint crossings in separate runs with and without anticipation. The video shows the enabled run. The courier test concerns a different character and a different set of samples. These experiments do not establish production performance.

The DM Sans and DM Mono licences are in [fonts](fonts/).

## Private profile

The portfolio opens without a name. Choose **Reveal profile** and enter the code separately. **Hide profile** or a reload returns to the public view. The browser only requests the encrypted file. The code never belongs in a URL, an Actions variable, a workflow log or a commit.

The [profile workflow](.github/workflows/profile.yml) publishes the encrypted value to `profile.txt`. Its optional `PORTFOLIO_PROFILE` Actions variable accepts only a sealed value. The format is `v1.` followed by base64 of the 12-byte nonce, AES-GCM ciphertext and 16-byte authentication tag. The additional authenticated data is `portfolio-v1`. The reveal code is a random 16-byte key in unpadded base64url.

When rotating the profile, use a fresh key and nonce. Run the workflow on main, verify the Pages deployment, then check the new code on the live site. A previously shared code can still open older copies of the encrypted file.
