# Carbon Studio v0.4.0 — Signed PC save editor (experimental)

## Editor right in your browser
https://xdomokun.github.io/nfscarbon-studio/

Static HTML/CSS/JavaScript. Extract the complete ZIP and open index.html in a modern browser, or upload all 12 files to the root of a GitHub Pages repository. No server, dependency installation, telemetry, account or game asset downloads. Save processing is local. No personal save or installation key is included.

## Major change: full PC signing
The editor recomputes Game MD5, the 16-byte file signature and all three EA CRCs, in the correct order. The original installation key is preserved byte for byte; the editor does not generate, expose, transfer or change the key. Original export remains an exact byte-for-byte backup. Editing is blocked when the original fails any integrity check. Edited export uses the original filename, without the previous NEEDS-SIGNATURE extension. This is verified against the supplied 0x4602c-byte PC layout only; **in-game loading and gameplay effects are not yet tested**. Close the game, back up your complete profile folder, and test only offline. Do not publish saves: their headers may contain installation-specific information.

## New features
- Cash (0–999,999,999 editor limit) and crew name (1–15 ASCII letters, numbers, spaces, underscore or dash) via documented career profile fields. Original test profile decoded as $15,000 and crew NAME. The active car reference can be set to an existing linked career vehicle.
- Bonus markers: get-out-of-jail and impound-strike counts, maximum 10 per type (editor limit), other marker entries preserved.
- Career garage: duplicate an existing customized car or add a compatible customized preset already in the save. Copies an independent customization record and part chain, and copies garage data from the currently selected career car. Does not invent stock-car customization or clone vinyl-linked presets. Only the ten observed garage slots and exact empty-record pattern are used. Career deletion/replacement is not implemented. Undo is available.
- Performance unlock: 51 documented upgrade IDs across seven categories and three tiers, avoiding duplicates. This sets unlock-list IDs, not installed packages. Actual menus and effects untested.
- Profile capacity: compressed profile can grow into the verified all-zero final file region only. Observed 16-byte aligned allocation plus 16 bytes of padding; header allocation updated, fixed file length retained. Rejects other layouts/nonempty trailing data. In-game parsing of an expanded block remains unverified.
- Existing features: raw/ZIP import, career/My Cars viewer, vehicle catalog, My Cars add/replace/remove for unlinked stock records, customized non-vinyl clone, raw tuning and max-package action, pursuit editing, part ID editor, alias editing, reward task flags, manual unlocks, binary/decoded comparisons, undo/redo/reset, German/English.

## Validation
Original supplied save: all five integrity values match and full repair reproduces every byte. Independently reproduced signature with Python hashlib and integer modular exponentiation. Node tests: cash/crew, markers, same-model career clone, different-model preset clone (RX-8 and Porsche Carrera GT), active vehicle, performance unlock (165 to 216 IDs), reward flags, combined mutations, all five checks and profile reparse. Chromium smoke test using injected scripts in HTML (direct file:// navigation restricted by test environment): ZIP import, money, markers, unlock, career preset, active selection, undo/redo, DE/EN, edited export. Reimport of exported bytes passed all five checks. No actual game or deployed GitHub Pages tested. No test artifacts or saves included.

## Remaining limitations
PC layout only; no console support or cross-install key conversion. Career removal/replacement, stock-car career creation, vinyl clone, full unlock catalog, named crew member editing, territory/race/challenge editing, autosculpt, named body parts, traffic/police injection remain incomplete. Some older functions are raw/experimental. All five integrity checks passing is not proof of game compatibility.

## Format references
Independent implementations of format facts and math, not reused third-party source files. Technical parameters and field locations documented by TheLastOfLogic/NFS-Carbon-Save-Editor: https://github.com/TheLastOfLogic/NFS-Carbon-Save-Editor (NFS Carbon/Get Registry Key.cs, MD5_Prep.cs, Read_Data_Table.cs, Save_Game_Structure.cs, NFS Carbon Jdkz and MD5 Data.txt). No reuse license verified; no copied third-party source files or assets included. JDLZ format: https://encode.su/threads/3216-Tool-for-JDLZ-Compression . MD5: RFC 1321. Independent fan project, not affiliated with EA.
