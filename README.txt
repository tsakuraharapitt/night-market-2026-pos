Night Market POS v6.0 — offline edition
================================================

This ZIP recreates the documented features of night-market-offline-v5.zip.
The original source archive was not available. This is a new implementation,
not a byte-for-byte recovery. No existing sales data is included.

FEATURES
English UI; 8 products; editable USD singles and bundle prices.
Starting prices remain $4 each / any mixed group of 3 for $10.
Cash / Venmo / Zelle / Other; device-local automatic saves; staff names.
Edit any active sale; void any active sale; product/payment summaries.
CSV and XML reports; JSON backups; multiple-device JSON merge and deduplication.
No external libraries, fonts, analytics, account, or sales upload.
Help tab: after-event instructions for each member and the team collector.
Responsive phone layout: 18px base text, large controls, readable product rows,
wrapping navigation and safe-area spacing. Browser text zoom remains enabled.
Uses available screen width rather than guessing an iPhone model's dimensions.

UPDATING FROM THE PREVIOUS RECREATED ZIP
Export a JSON backup first. Upload this folder's files to the same GitHub
repository and path, replacing the previous files. Reopen online and reload
once after the update finishes, then confirm V6.0, Settings > Pricing, and
the expandable Add note section are visible.
The local storage key is unchanged. V5 and v5.1 sales and backups are supported.
V6 exports use schemaVersion 2 to preserve price snapshots and sale notes.
Update every phone to v6 before sharing new backups; older apps cannot import
v6 backups. Importing sales never changes this phone's active prices.


PRICE PLANS AND OPTIONAL NOTES (V6)
Settings > Pricing > Create new prices. Give the plan a name, set the single
price, add/remove bundle offers or uncheck Offer enabled, and preview a
quantity. Apply to new sales saves the plan on this phone until replaced.
Finish or clear the current basket/edit before applying new prices.

Prices are USD, positive amounts with up to two decimal places. Up to 10
bundle offers are supported, with unique quantities from 2 to 999. Singles
and enabled bundles combine automatically for the lowest total. Mixed
products qualify together; bundle offers may repeat. No tax or fees added.
For example: $4 each, 3 for $10, 5 for $15 gives 6 for $19 and 8 for $25.
The checkout shows the active plan and exact calculation.

Every new sale saves a copy of its price plan. Earlier sales are never
repriced when a plan changes. Editing quantities recalculates the total
using that sale's original prices. V5/v5.1 sales without a price snapshot
retain the original $4 each / 3 for $10 structure, including when edited.
Voids and merges preserve the saved prices.

Each phone's active plan is independent. Pause sales for a mid-event change,
manually set the same prices on each phone, compare the checkout price
labels, and resume together. There is no price-plan export/import or sync.
The existing sales JSON export includes per-sale price snapshots for merging.

On New sale, expand Add note (optional) to reveal the note box. Notes support
1,000 characters and can be edited or cleared through History > Edit. Notes
are preserved in History, CSV, XML, JSON backups, and merges. Clear/Cancel and
a successful save clear the note for the next sale; failed saves retain it.

CSV adds the plan name, plan ID, single price, bundle definitions and note.
XML includes structured pricing and a note. JSON preserves exact snapshots.

PRODUCTS
1. Orange Butter Cake
2. Classic Chocolate Cake
3. Pear & Caramel Tart
4. Caramel Pudding
5. Maple Pudding
6. Butter Sablé
7. Tea Sablé
8. Sponge Cake
Product names can be changed in Settings. Existing sales retain their names.
Product IDs p1–p8 remain fixed; keep the same product order on all devices.
Mixed-product bundle pricing is used. No taxes or fees are added.

GitHub Pages / iPhone setup（日本語）
------------------------------------
1. このZIPをパソコンにダウンロードして、すべて展開します。
2. night-market-offline フォルダを開きます。
3. GitHubの公開用リポジトリに、フォルダ内のファイルをアップロードします。
   ZIPそのものではなく中身をアップロードし、index.htmlを直下に置きます。
   .nojekyllは任意です。非表示で選択できなくても本アプリは動作します。
4. リポジトリの Settings > Pages で、main ブランチ / (root) を公開元にします。
5. 公開されたHTTPS URLを各iPhoneのSafariで開きます。
6. 「Offline ready」と表示されるまで待ちます。
7. Safariの共有メニューから「ホーム画面に追加」を選択します。
8. ホーム画面から起動し、Settingsで各スタッフ名を保存します。
9. 機内モードにし、いったん閉じてから起動して、記録・修正・取消を試します。
10. JSON backup の保存と、別端末からの統合も販売前に確認してください。

直接index.htmlを開く方法は画面確認用です。オフラインPWAとしての
インストールにはHTTPS配信（開発確認のみlocalhostも可）が必要です。
GitHubやiPhoneのメニュー名は環境によって異なる場合があります。

SELLING / EDITING
Save your staff name in Settings first. Tap + / − or enter quantities,
select a payment method, and tap Record sale. Storage is committed before
the basket clears. A save failure leaves the basket available to retry.
History > Edit changes quantities and payment; it retains the original staff.
History > Void sale excludes the sale from summaries but keeps its record.
Voids cannot be undone in the UI.

BACKUP / MERGE
Summary > JSON backup: save the file in Files and share via AirDrop, etc.
On the collecting device, export a backup first, then choose all JSON files
under Merge device records. A malformed file cancels the entire import.
Every sale has a unique ID. The same backup can be imported repeatedly.
Higher revision wins; equal revisions use updatedAt and a deterministic tie
break. Voids remain in backups, preventing an old backup from restoring them.
Independent edits to the same sale are resolved, not combined; preferably
edit each sale only on its originating device. Keep device clocks correct.
The collecting device keeps its own staff/settings. Summary includes all
imported records. JSON is for backups/merge; CSV and XML are reports only.
CSV uses one row per nonzero product line. The sale total is repeated on each
line: do NOT sum that column without grouping by Sale ID. VOID rows are marked.
This recreation uses format night-market-offline. V6 exports schemaVersion 2
and accepts the recreated v5/v5.1 schemaVersion 1 backups too.
Import compatibility with unknown JSON from the original app is not verified.

DATA SAFETY
Data is browser-local (localStorage), separate on each device/browser/origin.
It is not sent to GitHub. Back up regularly. Clearing website data, deleting
the app, private browsing, storage eviction or changing URL/origin can lose
access to records. Never upload sales backup files to the public repository.
Opening this new app does not automatically recover any older app's storage.

VALIDATION
Automated checks include 497 independent bundle-price comparisons, app events
with in-memory storage, legacy migration, saved price snapshots, notes and
failed-save recovery. Checks also cover edits, voids, duplicate merges, conflict order,
summaries, backup validation, exports, JavaScript syntax, PWA assets and a
simulated offline service-worker response. ZIP integrity is checked separately.
GitHub publication and physical iPhone installation are not performed here.
Test on each staff device before using it for actual sales.
