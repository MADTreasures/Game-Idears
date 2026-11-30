
// ===== [20] EDITOR – Teil 1: Grundgerüst, Dialoge, Rückgängig, Formular-Generator =====
// Der Editor ist eine eigene DOM-Oberfläche über dem Spiel. Er verändert ausschliesslich das
// Projektobjekt DB. Jede Änderung endet mit Editor.commit() (Schnappschuss für Rückgängig).
// Formulare entstehen aus Feldbeschreibungen { k, label, t, ... } (siehe Editor.field).
//
// AUFBAU:   Teil 1 Grundgerüst + Formular-Generator   | Teil 2 Editor.SCHEMAS + Datenbank-Seiten
//           Teil 3 Karteneditor (NPCs/Ereignisse/Übergänge) | Teil 4 Pixel-Editor | Teil 5 Projekt + Validierung
// ERWEITERN:
//  - Neues Datenfeld:      eine Zeile in Editor.SCHEMAS[tabelle].fields (bzw. NPC_FIELDS/EVENT_FIELDS/WARP_FIELDS/MAP_FIELDS in Teil 3).
//  - Neue Datentabelle:    Eintrag in Editor.SCHEMAS (title, table, prefix, make, fields) + Zeile in Editor.PAGES.
//  - Neue Aktion/Bedingung: nur in Act.defs / Cond.defs (Engine) eintragen – Formular und Validierung entstehen automatisch.
//  - Neuer Feldtyp:        Zweig in Editor.field ergänzen (und Standardwert in Editor.defaults).
//  - Neue Editor-Seite:    Editor.pages[id] = { render(main), key?(e,k,mod), goto?(ziel), onRestore?() } + Zeile in Editor.PAGES.
//  - Neue Prüfregel:       in Editor.validate (Teil 5) err(...) / warn(...) mit Sprungziel aufrufen.
// Feldoptionen: k (Pfad, z.B. 'base.hp'), label, t (Typ), def (Standard), opt (leer erlaubt), min/max, help, ph (Platzhalter),
//               opts (Auswahl), ref (Tabelle), of (Unterfelder einer Liste), if (o => sichtbar?), re (Formular nach Änderung neu aufbauen).
const ED_CSS = `
#ed-root{position:fixed;inset:0;z-index:50;display:none;flex-direction:column;background:#1b1e26;color:#d8dee9;font:13px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-user-select:none;user-select:none}
#ed-root.open{display:flex}
#ed-root *{box-sizing:border-box}
#ed-root input,#ed-root select,#ed-root textarea{background:#14171d;color:#e6ebf3;border:1px solid #414a5c;border-radius:4px;padding:3px 6px;font:inherit;max-width:100%;-webkit-user-select:text;user-select:text}
#ed-root input:focus,#ed-root select:focus,#ed-root textarea:focus{outline:1px solid #6fbf73;border-color:#6fbf73}
#ed-root input[type=number]{width:72px}
#ed-root input[type=checkbox]{width:16px;height:16px;vertical-align:middle;accent-color:#6fbf73}
#ed-root textarea{width:100%;min-height:54px;resize:vertical;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px}
#ed-root canvas{image-rendering:pixelated;image-rendering:crisp-edges}
.ed-top{display:flex;align-items:center;gap:6px;padding:6px 10px;background:#252a35;border-bottom:1px solid #353c4a;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;flex:none}
.ed-top>*{flex:none}
.ed-top>.ed-spacer{flex:1 0 4px}
.ed-title{font-weight:700;margin-right:8px;color:#9fd27f;font-size:14px}
.ed-btn{background:#323949;color:#d8dee9;border:1px solid #485166;border-radius:5px;padding:4px 10px;font:inherit;cursor:pointer;white-space:nowrap}
.ed-btn:hover{background:#3d465a}
.ed-btn.on{background:#3f7d4e;border-color:#62b077;color:#fff}
.ed-btn.pri{background:#2f6f9f;border-color:#4f97cc;color:#fff}
.ed-btn.danger{background:#6d2a34;border-color:#a8505c;color:#ffdfe3}
.ed-btn.sm{padding:1px 7px;font-size:12px}
.ed-btn:disabled{opacity:.4;cursor:default}
.ed-spacer{flex:1}
.ed-status{font-size:12px;color:#8f99ad;margin:0 6px}
.ed-status.dirty{color:#f0b35a;font-weight:600}
.ed-body{flex:1;display:flex;min-height:0}
.ed-nav{width:148px;background:#20242d;border-right:1px solid #353c4a;overflow:auto;padding:6px 0;flex:none}
.ed-nav button{display:block;width:100%;text-align:left;background:none;border:0;color:#b9c2d3;padding:6px 14px;font:inherit;cursor:pointer}
.ed-nav button:hover{background:#2a303c}
.ed-nav button.on{background:#323949;color:#fff;box-shadow:inset 3px 0 0 #6fbf73}
.ed-navsep{height:1px;background:#353c4a;margin:6px 0}
.ed-main{flex:1;min-width:0;display:flex;min-height:0}
.ed-col{display:flex;flex-direction:column;min-height:0}
.ed-list{width:236px;flex:none;border-right:1px solid #353c4a;background:#20242d}
.ed-listhead{padding:6px;display:flex;gap:4px;flex-wrap:wrap;border-bottom:1px solid #353c4a;flex:none}
.ed-listhead input{flex:1 1 100%;min-width:60px}
.ed-listhead select{flex:1;min-width:60px}
.ed-items{flex:1;overflow:auto}
.ed-item{display:flex;align-items:center;gap:6px;padding:4px 8px;cursor:pointer;border-bottom:1px solid #262b35;min-height:28px}
.ed-item:hover{background:#2a303c}
.ed-item.on{background:#34405a}
.ed-item small{color:#7f8aa0;margin-left:auto;font-size:11px;white-space:nowrap}
.ed-item span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ed-item canvas,.ed-prev{flex:none;background:#e0f8d0;border-radius:2px}
.ed-form{flex:1;overflow:auto;padding:12px 16px;min-width:0}
.ed-form h2{margin:0 0 10px;font-size:16px;color:#fff;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ed-form h2 small{color:#7f8aa0;font-weight:400;font-size:12px}
.ed-h3{margin:14px 0 6px;font-size:12px;color:#9fd27f;text-transform:uppercase;letter-spacing:.5px;border-bottom:1px solid #353c4a;padding-bottom:2px}
.ed-f{display:flex;align-items:flex-start;gap:8px;margin:5px 0}
.ed-f>label{width:150px;flex:none;color:#aab4c6;padding-top:4px}
.ed-f>.ed-v{flex:1;min-width:0;display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.ed-f.blk{flex-direction:column;gap:2px}
.ed-f.blk>label{width:auto;padding-top:0}
.ed-f.blk>.ed-v{width:100%}
.ed-inl{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:flex-end;flex:1;min-width:0}
.ed-inl .ed-f{flex-direction:column;gap:1px;margin:0}
.ed-inl .ed-f>label{width:auto;padding:0;font-size:11px;color:#8792a8}
.ed-inl .ed-f>.ed-v{flex:none}
.ed-inl .ed-f.blk{flex-basis:100%}
.ed-lst{border-left:2px solid #3b4558;padding-left:8px;width:100%}
.ed-row{display:flex;gap:6px;align-items:flex-start;background:#222733;border:1px solid #333b4b;border-radius:5px;padding:5px 6px;margin:4px 0}
.ed-rowbtns{display:flex;gap:2px;flex:none}
.ed-row>.ed-rowbtns{margin-left:auto}
.ed-rowbody{flex:1;min-width:0}
.ed-act{background:#222733;border:1px solid #333b4b;border-radius:5px;margin:4px 0}
.ed-acthead{display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:4px 6px;background:#2a3040;border-radius:5px 5px 0 0}
.ed-acthead select{flex:1;min-width:110px}
.ed-acthead b{color:#7f8aa0;width:18px;text-align:right;font-weight:400}
.ed-actbody{padding:4px 8px 6px}
.ed-chips{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
.ed-chip{background:#34405a;border-radius:10px;padding:1px 4px 1px 8px;display:inline-flex;gap:4px;align-items:center}
.ed-chip button{background:none;border:0;color:#c9d1e0;cursor:pointer;padding:0 3px}
.ed-warn{color:#f0b35a}
.ed-err{color:#ff8b8b}
.ed-hint{color:#7f8aa0;font-size:12px}
.ed-modalbg{position:fixed;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:60}
.ed-modal{background:#252a35;border:1px solid #485166;border-radius:8px;padding:16px;min-width:340px;max-width:92vw;max-height:88vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.5)}
.ed-modal{color:#d8dee9}
.ed-modal input,.ed-modal select,.ed-modal textarea{background:#14171d;color:#e6ebf3;border:1px solid #414a5c;border-radius:4px;padding:4px 7px;font:inherit;max-width:100%}
.ed-modal input[type=number]{width:96px}
.ed-modal textarea{width:100%;min-height:60px}
.ed-modal h3{margin:0 0 10px;font-size:15px;color:#fff}
.ed-modal p{margin:6px 0;white-space:pre-wrap}
.ed-modalbtns{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
.ed-toast{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#2f6f9f;color:#fff;padding:8px 16px;border-radius:6px;z-index:70;box-shadow:0 4px 16px rgba(0,0,0,.4);max-width:80vw}
.ed-toast.bad{background:#8a2f3d}
.ed-tools{display:flex;gap:4px;align-items:center;flex-wrap:wrap;padding:5px 8px;background:#232833;border-bottom:1px solid #353c4a;flex:none}
.ed-tools .ed-sep{width:1px;height:20px;background:#414a5c;margin:0 4px}
.ed-mapwrap{flex:1;overflow:auto;background:#101216;position:relative;touch-action:none}
.ed-mapwrap canvas{display:block;cursor:crosshair;margin:6px auto}
.ed-side{width:330px;flex:none;border-left:1px solid #353c4a;background:#20242d;overflow:auto;padding:8px 10px}
.ed-side .ed-f>label{width:104px}
.ed-side .ed-f.blk>label,.ed-side .ed-inl .ed-f>label{width:auto}
.ed-side .ed-actbody .ed-f{flex-direction:column;gap:2px}
.ed-side .ed-actbody .ed-f>label{width:auto;padding-top:0}
.ed-side .ed-actbody .ed-f>.ed-v{width:100%}
#ed-root .ed-side select{max-width:178px}
#ed-root .ed-side .ed-lst select{max-width:150px}
#ed-root .ed-side.wide select{max-width:260px}
.ed-palcol{width:214px;flex:none;border-right:1px solid #353c4a;background:#20242d}
.ed-pal{display:flex;flex-wrap:wrap;gap:3px;padding:6px;overflow:auto;align-content:flex-start;flex:1}
.ed-pal canvas{cursor:pointer;border:2px solid transparent;border-radius:3px;background:#e0f8d0}
.ed-pal canvas.on{border-color:#ffd24a}
.ed-pal .ed-palitem{position:relative;line-height:0}
.ed-pal .ed-palitem i{position:absolute;right:1px;bottom:1px;font:9px/1 system-ui;background:rgba(20,22,28,.8);color:#ffb0b0;padding:1px 2px;border-radius:2px;font-style:normal;pointer-events:none}
.ed-swatch{width:30px;height:30px;border:2px solid #485166;border-radius:4px;cursor:pointer;flex:none}
.ed-swatch.on{border-color:#ffd24a;box-shadow:0 0 0 1px #ffd24a}
.ed-checker{background-image:linear-gradient(45deg,#bbb 25%,transparent 25%,transparent 75%,#bbb 75%),linear-gradient(45deg,#bbb 25%,#eee 25%,#eee 75%,#bbb 75%);background-size:10px 10px;background-position:0 0,5px 5px}
.ed-matrix{border-collapse:collapse;font-size:11px}
.ed-matrix th{font-weight:400;color:#aab4c6;padding:2px 3px;white-space:nowrap}
.ed-matrix th.v{writing-mode:vertical-rl;transform:rotate(180deg);height:64px}
.ed-matrix td{width:22px;height:22px;text-align:center;border:1px solid #333b4b;cursor:pointer;background:#1b1e26}
.ed-matrix td.f2{background:#2f6b3c;color:#fff}.ed-matrix td.f05{background:#7a4a2a;color:#fff}.ed-matrix td.f0{background:#111;color:#999}
.ed-issue{padding:5px 8px;border-bottom:1px solid #262b35;cursor:pointer;display:flex;gap:8px}
.ed-issue:hover{background:#2a303c}
.ed-issue b{flex:none;width:64px}
/* --- Karteneditor: Kartenfläche mit schwebender Zoom-Leiste, Hilfsklassen der Palette --- */
.ed-maparea{flex:1;min-height:0;position:relative;display:flex}
.ed-zoombar{position:absolute;right:10px;bottom:10px;display:flex;gap:4px;align-items:center;background:rgba(27,30,38,.9);border:1px solid #414a5c;border-radius:8px;padding:4px;z-index:3}
.ed-zoombar>span{min-width:46px;text-align:center;font-size:12px;color:#c9d1e0}
.ed-zoombar.v{flex-direction:column-reverse;right:6px;bottom:8px}
.ed-zoombar.v .ed-lbl2{display:none}
.ed-zoombar.v>span{min-width:0}
.ed-icofit{display:inline-block;width:12px;height:12px;border:2px solid currentColor;border-radius:2px;vertical-align:-2px}
.ed-mapwrap.barv{padding-right:60px}
.ed-mapwrap.barh{padding-bottom:56px}
.ed-prefab{width:100%;margin-bottom:6px;line-height:1.2}
.ed-palopt{width:100%}
.ed-pal.ed-pallist{display:block;padding:0}
.ed-drawerbtn{display:none}
.ed-btn.unsaved{box-shadow:0 0 0 2px #f0b35a}
/* Leiste für das gerade Ausgewählte (Bereich oder NPC/Ereignis/Übergang): steht vorn in der Werkzeugzeile */
.ed-selbar{display:inline-flex;gap:4px;align-items:center;background:#3a3320;border:1px solid #c9a23a;border-radius:6px;padding:2px 6px;margin-right:4px}
.ed-selbar b{color:#ffd24a;font-weight:600;white-space:nowrap;margin-right:2px}
.ed-selbar small{color:#c9b98a;white-space:nowrap}
/* Pfeil am rechten Rand wischbarer Leisten, solange dort noch Schaltflächen folgen (Klasse ed-more setzt Editor.updHint) */
.ed-hs.ed-more::after{content:'›';position:sticky;right:0;flex:none;align-self:stretch;display:flex;align-items:center;justify-content:flex-end;width:36px;margin-left:-36px;padding-right:6px;font-size:24px;line-height:1;font-weight:700;color:#9fd27f;background:linear-gradient(to right,rgba(27,30,38,0),rgba(27,30,38,.96) 55%);pointer-events:none}
.ed-top::-webkit-scrollbar,.ed-nav::-webkit-scrollbar,.ed-tools::-webkit-scrollbar,.ed-toolrows::-webkit-scrollbar,.ed-listhead::-webkit-scrollbar{display:none}
/* --- Touch-Geräte: grössere Schaltflächen --- */
@media (pointer:coarse){.ed-btn{padding:7px 12px}.ed-btn.sm{padding:5px 10px;font-size:13px}#ed-root input,#ed-root select{min-height:32px}#ed-root input[type=checkbox]{min-height:0;width:20px;height:20px}.ed-item{min-height:36px}}
/* --- Schmale Bildschirme (Tablet, Handy, Faltgerät): Navigation als Leiste oben, Karte über die ganze Breite,
       Tile-Palette als Leiste unten, Eigenschaften als ausklappbares Fenster --- */
@media (max-width:1100px){
.ed-title,.ed-top .ed-lbl{display:none}
.ed-status{max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ed-body{flex-direction:column}
.ed-nav{width:auto;display:flex;overflow-x:auto;padding:0;border-right:0;border-bottom:1px solid #353c4a;scrollbar-width:none}
.ed-nav button{width:auto;white-space:nowrap;padding:8px 12px;flex:none}
.ed-nav button.on{box-shadow:inset 0 -3px 0 #6fbf73}
.ed-navsep{width:1px;height:auto;margin:6px 2px;flex:none}
.ed-list{width:190px}
.ed-mapmain{flex-direction:column;position:relative}
.ed-mapmain .ed-tools{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
.ed-mapmain .ed-tools>*{flex:none}
.ed-mapmain .ed-palcol{order:3;width:auto;border-right:0;border-top:1px solid #353c4a;flex:none}
.ed-mapmain .ed-palcol .ed-listhead{flex-wrap:nowrap;overflow-x:auto;border-bottom:0;padding:4px 6px 0;align-items:center;scrollbar-width:none}
.ed-mapmain .ed-palcol .ed-listhead>*{flex:none}
.ed-mapmain .ed-palcol .ed-listhead input{flex:0 0 130px;width:130px}
.ed-mapmain .ed-palcol .ed-listhead select{flex:0 0 140px;width:140px}
.ed-mapmain .ed-pal,.ed-mapmain .ed-pal.ed-pallist{display:flex;flex:none;flex-direction:column;flex-wrap:wrap;height:86px;overflow-x:auto;overflow-y:hidden;padding:5px 6px;gap:3px;align-content:flex-start}
.ed-mapmain .ed-pal .ed-hint{display:none}
.ed-mapmain .ed-pal .ed-item{border:1px solid #333b4b;border-radius:5px;padding:2px 8px;min-height:34px;max-width:200px}
.ed-mapmain .ed-palopt{width:auto}
.ed-mapmain .ed-prefab{width:auto;margin:0 6px 0 0;max-width:170px}
.ed-mapmain .ed-prefab canvas{max-height:46px;width:auto;height:auto;max-width:160px}
.ed-mapmain .ed-side{position:absolute;top:0;right:0;bottom:0;width:min(440px,94%);z-index:5;display:none;border-left:1px solid #485166;box-shadow:-10px 0 28px rgba(0,0,0,.55)}
.ed-mapmain .ed-side.open{display:block}
.ed-mapmain .ed-side.wide{width:100% !important}
.ed-drawerbtn{display:inline-block}
}
/* niedrige Bildschirme (Handy quer): die drei Werkzeugzeilen zu einer wischbaren Zeile zusammenfassen */
@media (max-width:1100px) and (max-height:560px){
.ed-toolrows{display:flex;overflow-x:auto;flex:none;scrollbar-width:none;border-bottom:1px solid #353c4a}
.ed-toolrows .ed-tools{border-bottom:0}
.ed-mapmain .ed-pal,.ed-mapmain .ed-pal.ed-pallist{height:46px}
}
/* sehr schmale Bildschirme (Handy hochkant): Listen und Formulare untereinander */
@media (max-width:700px){
.ed-main:not(.ed-mapmain){flex-direction:column}
.ed-main:not(.ed-mapmain) .ed-list{width:auto;max-height:30vh;border-right:0;border-bottom:1px solid #353c4a;flex:none}
.ed-main:not(.ed-mapmain) .ed-side{width:auto !important;max-height:34vh;border-left:0;border-top:1px solid #353c4a;flex:none}
.ed-form{padding:10px}
.ed-status{display:none}
.ed-top{gap:4px;padding:6px}
.ed-top .ed-btn{padding:7px 10px}
.ed-rowlbl{display:none}
.ed-mapmain .ed-mapsel{max-width:42vw}
.ed-f{flex-direction:column;gap:2px}.ed-f>label{width:auto;padding-top:0}.ed-f>.ed-v{width:100%}
.ed-modal{min-width:0;width:94vw}
}
`;

// ----- kleine DOM-Helfer -------------------------------------------------------
function edEl(tag, props, kids) {
  const e = document.createElement(tag);
  if (props) for (const k in props) {
    const v = props[k]; if (v == null) continue;
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v;
    else if (k === 'style') e.style.cssText = v; else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
  }
  if (kids != null) for (const c of [].concat(kids)) if (c != null) e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  return e;
}
function edBtn(label, fn, cls, title) { return edEl('button', { class: 'ed-btn' + (cls ? ' ' + cls : ''), type: 'button', text: label, title: title, onclick: fn }); }
function edGet(o, path) { for (const k of String(path).split('.')) { if (o == null) return undefined; o = o[k]; } return o; }
function edSet(o, path, v) {
  const p = String(path).split('.');
  for (let i = 0; i < p.length - 1; i++) { if (o[p[i]] == null || typeof o[p[i]] !== 'object') o[p[i]] = /^\d+$/.test(p[i + 1]) ? [] : {}; o = o[p[i]]; }
  if (v === undefined) delete o[p[p.length - 1]]; else o[p[p.length - 1]] = v;
}

const Editor = {
  root: null, main: null, page: 'maps', sel: {}, cache: {},
  changed: false,   // Projekt wurde geändert, seit die Engine zuletzt synchronisiert wurde
  dirty: false,     // ungespeicherte Änderungen (gegenüber Arbeitskopie/Export)
  undoStack: [], redoStack: [], snap: '', resumeSong: '',
  // Seiten des Editors: [id, Titel]; '-' = Trennlinie. Renderer liegen in Editor.pages[id].render(main).
  PAGES: [['maps', 'Karten'], ['tiles', 'Tiles'], ['charsets', 'Figuren'], ['pixel', 'Pixel-Editor'], ['-'],
    ['monsters', 'Monster'], ['moves', 'Attacken'], ['types', 'Typen'], ['items', 'Gegenstände'], ['trainers', 'Trainer'], ['shops', 'Shops'], ['gyms', 'Arenen'], ['quests', 'Quests'], ['-'],
    ['songs', 'Musik'], ['sfx', 'Soundeffekte'], ['-'], ['meta', 'Einstellungen'], ['project', 'Projekt'], ['validate', 'Validierung']],
  pages: {},

  // ---------------------------------------------------------------------------
  build() {
    document.head.appendChild(edEl('style', { text: ED_CSS }));
    const root = Editor.root = edEl('div', { id: 'ed-root' });
    // Schaltfläche mit Symbol + Beschriftung; auf schmalen Bildschirmen bleibt nur das Symbol (CSS .ed-lbl).
    const ib = (icon, label, fn, cls, title) => { const b = edBtn(icon, fn, cls, title || label.trim()); b.appendChild(edEl('span', { class: 'ed-lbl', text: label })); return b; };
    Editor.btnUndo = ib('↶', ' Rückgängig', () => Editor.undo(), '', 'Rückgängig (Strg+Z)');
    Editor.btnRedo = ib('↷', ' Wiederholen', () => Editor.redo(), '', 'Wiederholen (Strg+Y)');
    Editor.statusEl = edEl('span', { class: 'ed-status' });
    root.appendChild(edEl('div', { class: 'ed-top' }, [
      edEl('span', { class: 'ed-title', text: 'Animora-Editor' }),
      (Editor.btnSave = edBtn('Speichern', () => Editor.save(), 'pri', 'Arbeitskopie im Browser speichern (Strg+S)')),
      Editor.btnUndo, Editor.btnRedo,
      ib('✓', ' Validieren', () => Editor.go({ page: 'validate' }), '', 'Projekt prüfen (Validieren)'),
      ib('▶', ' Spiel testen', () => Editor.test(), 'on', 'Neues Testspiel ab Spielstart'),
      ib('⬇', ' Spiel exportieren', () => Editor.exportHTML(), '', 'Fertiges Spiel als eigenständige HTML-Datei exportieren (ohne Editor, zum Weitergeben)'),
      edEl('span', { class: 'ed-spacer' }), Editor.statusEl,
      ib('✕', ' Schliessen (F2)', () => Editor.close(), '', 'Editor schliessen (F2)')
    ]));
    Editor.nav = edEl('div', { class: 'ed-nav' });
    for (const p of Editor.PAGES) {
      if (p[0] === '-') Editor.nav.appendChild(edEl('div', { class: 'ed-navsep' }));
      else Editor.nav.appendChild(edEl('button', { type: 'button', text: p[1], 'data-page': p[0], onclick: () => Editor.go({ page: p[0] }) }));
    }
    Editor.main = edEl('div', { class: 'ed-main' });
    root.appendChild(edEl('div', { class: 'ed-body' }, [Editor.nav, Editor.main]));
    document.body.appendChild(root);
    Editor.hintScroll(root.querySelector('.ed-top')); Editor.hintScroll(Editor.nav);
    window.addEventListener('resize', () => { if (Engine.editorOpen) Editor.updHints(); });
    window.addEventListener('keydown', Editor.onKey);
    window.addEventListener('beforeunload', e => { if (Editor.dirty) { e.preventDefault(); e.returnValue = ''; } });
  },
  open() {
    if (!Editor.root) Editor.build();
    Engine.editorOpen = true; Input.releaseAll();
    Editor.resumeSong = Sound.wantId || ''; Sound.stopSong(); Sound.wantId = '';     // im Editor läuft keine Musik (nur Vorschau auf der Musik-Seite)
    // Grundlage für Rückgängig; hat sich DB ausserhalb des Editors geändert, wird der Verlauf verworfen.
    const now = JSON.stringify(DB);
    if (now !== Editor.snap) { Editor.snap = now; if (Editor.undoStack.length || Editor.redoStack.length) { Editor.undoStack = []; Editor.redoStack = []; } }
    Editor.root.classList.add('open'); Editor.render();
  },
  // Wischbare Leisten (schmale Bildschirme): zeigt rechts einen Pfeil, solange dort noch Inhalt folgt.
  hintScroll(el) {
    if (!el) return el;
    if (!el.classList.contains('ed-hs')) { el.classList.add('ed-hs'); el.addEventListener('scroll', () => Editor.updHint(el), { passive: true }); }
    requestAnimationFrame(() => Editor.updHint(el)); return el;
  },
  updHint(el) { el.classList.toggle('ed-more', el.scrollWidth - el.clientWidth - el.scrollLeft > 6); },
  updHints() { if (Editor.root) requestAnimationFrame(() => Editor.root.querySelectorAll('.ed-hs').forEach(Editor.updHint)); },
  // Übernimmt eine noch nicht bestätigte Eingabe (Feld verliert den Fokus -> change-Ereignis).
  flush() { const a = document.activeElement; if (a && Editor.root && Editor.root.contains(a) && a.blur) a.blur(); },
  close() {
    if (!Editor.root) return;
    Editor.flush(); Editor.root.classList.remove('open'); Engine.editorOpen = false; Sound.stopSong();
    if (Editor.pages.pixel && Editor.pages.pixel.stopAnim) Editor.pages.pixel.stopAnim();
    if (Editor.changed) { Editor.changed = false; Engine.reloadData(); Engine.toTitle(); }
    else if (Editor.resumeSong) Sound.playSong(Editor.resumeSong);
  },
  // Testspiel starten (o = {map,x,y} oder leer für Spielstart). F2 führt zurück in den Editor.
  test(o) {
    Editor.flush(); Editor.root.classList.remove('open'); Engine.editorOpen = false; Editor.changed = false; Sound.stopSong();
    if (Editor.toastEl) { Editor.toastEl.remove(); Editor.toastEl = null; }
    if (Editor.pages.pixel && Editor.pages.pixel.stopAnim) Editor.pages.pixel.stopAnim();
    try { Engine.startTest(o); } catch (e) { console.error(e); Editor.open(); Editor.alert('Das Testspiel konnte nicht gestartet werden:\n' + e.message); }
  },
  // Wechselt Seite/Eintrag. t: {page, id?, map?, kind?, ent?, sprite?}
  go(t) {
    if (t.page) Editor.page = t.page;
    if (t.id != null) Editor.sel[t.page] = t.id;
    const pg = Editor.pages[Editor.page]; if (pg && pg.goto) pg.goto(t);
    Editor.render();
  },
  render() {
    if (!Editor.root) return;
    Editor.cache = {};
    Editor.nav.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.getAttribute('data-page') === Editor.page));
    const pg = Editor.pages[Editor.page]; Editor.main.innerHTML = ''; Editor.main.className = 'ed-main';
    try { if (pg) pg.render(Editor.main); else Editor.main.appendChild(edEl('div', { class: 'ed-form', text: 'Seite fehlt: ' + Editor.page })); }
    catch (e) { console.error('Leinenmeister-Editor:', e); Editor.main.appendChild(edEl('div', { class: 'ed-form ed-err', text: 'Fehler beim Anzeigen dieser Seite: ' + e.message })); }
    Editor.updateStatus();
  },
  updateStatus() {
    if (!Editor.statusEl) return;
    Editor.statusEl.textContent = Editor.dirty ? '● Ungespeicherte Änderungen' : 'Gespeichert' + (Project.source === 'working' ? ' (Arbeitskopie)' : '');
    Editor.statusEl.classList.toggle('dirty', Editor.dirty); if (Editor.btnSave) Editor.btnSave.classList.toggle('unsaved', Editor.dirty);   // auf Handys ist der Statustext ausgeblendet
    Editor.updHints();
    Editor.btnUndo.disabled = !Editor.undoStack.length; Editor.btnRedo.disabled = !Editor.redoStack.length;
  },

  // --- Rückgängig / Wiederholen (Schnappschüsse des gesamten Projekts) --------
  // Nach JEDER Änderung an DB aufrufen. Liefert true, wenn sich etwas geändert hat.
  commit() {
    const now = JSON.stringify(DB); Editor.cache = {};
    if (now === Editor.snap) return false;
    Editor.undoStack.push(Editor.snap); if (Editor.undoStack.length > 40) Editor.undoStack.shift();
    Editor.redoStack = []; Editor.snap = now; Editor.changed = true; Editor.dirty = true; Editor.updateStatus();
    return true;
  },
  restore(snap) {
    Data.init(JSON.parse(snap)); Editor.snap = JSON.stringify(DB);
    Gfx.invalidate(); Sound.invalidate(); Editor.changed = true; Editor.dirty = true;
    for (const k in Editor.pages) if (Editor.pages[k].onRestore) Editor.pages[k].onRestore();   // flüchtigen Seitenzustand verwerfen
    Editor.render();
  },
  undo() { if (!Editor.undoStack.length) return; Editor.redoStack.push(Editor.snap); Editor.restore(Editor.undoStack.pop()); },
  redo() { if (!Editor.redoStack.length) return; Editor.undoStack.push(Editor.snap); Editor.restore(Editor.redoStack.pop()); },
  // Ersetzt das gesamte Projekt (Import, Sicherung, Verwerfen) – als ein Rückgängig-Schritt.
  replaceProject(fn) {
    const before = Editor.snap; fn();
    Editor.snap = JSON.stringify(DB);
    if (Editor.snap !== before) { Editor.undoStack.push(before); Editor.redoStack = []; Editor.changed = true; }
    Gfx.invalidate(); Sound.invalidate();
    for (const k in Editor.pages) if (Editor.pages[k].onRestore) Editor.pages[k].onRestore();
    Editor.render();
  },
  save() {
    Editor.flush();
    if (Project.saveWorking()) { Editor.snap = JSON.stringify(DB); Editor.dirty = false; Editor.toast('Projekt gespeichert (Arbeitskopie im Browser). Für eine dauerhafte Datei: HTML oder JSON exportieren.'); }
    else Editor.alert('Speichern fehlgeschlagen: Der Browser-Speicher ist voll oder gesperrt.\nBitte das Projekt als JSON oder HTML exportieren.');
    Editor.updateStatus();
  },
  // withEditor = false: reine Spieldatei (ohne Editor). true: Editor-Datei zum Weiterbearbeiten.
  async exportHTML(withEditor) {
    Editor.flush();
    const issues = Editor.validate(), errs = issues.filter(i => i.level === 'error');
    if (errs.length && !(await Editor.confirm('Die Validierung meldet ' + errs.length + ' Fehler:\n\n' + errs.slice(0, 8).map(i => '• ' + i.msg).join('\n') + (errs.length > 8 ? '\n…' : '') + '\n\nTrotzdem exportieren?', 'Trotzdem exportieren'))) { Editor.go({ page: 'validate' }); return; }
    try { Project.exportHTML({ editor: !!withEditor }); Editor.snap = JSON.stringify(DB); Editor.toast(withEditor ? 'Editor-Datei exportiert: ' + Project.fileBase() + '-Editor.html' : 'Spiel exportiert (ohne Editor): ' + Project.fileBase() + '.html'); }
    catch (e) { Editor.alert('Export fehlgeschlagen: ' + e.message); }
    Editor.updateStatus();
  },
  onKey(e) {
    if (!Engine.editorOpen || !Editor.root || !Editor.root.classList.contains('open')) return;
    const typing = Input.typing(e), k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (Editor.modal) { if (e.key === 'Escape') Editor.modal.cancel(); else if (e.key === 'Enter' && (!typing || e.target.tagName === 'INPUT')) { e.preventDefault(); Editor.modal.ok(); } return; }
    if (mod && k === 's') { e.preventDefault(); if (typing) e.target.blur(); Editor.save(); return; }
    if (typing) return;
    if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) Editor.redo(); else Editor.undo(); return; }
    if (mod && k === 'y') { e.preventDefault(); Editor.redo(); return; }
    const pg = Editor.pages[Editor.page]; if (pg && pg.key && pg.key(e, k, mod)) e.preventDefault();
  },

  // --- Dialoge -----------------------------------------------------------------
  toast(msg, bad) {
    if (Editor.toastEl) Editor.toastEl.remove();
    const t = Editor.toastEl = edEl('div', { class: 'ed-toast' + (bad ? ' bad' : ''), text: msg }); document.body.appendChild(t);
    setTimeout(() => { if (Editor.toastEl === t) { t.remove(); Editor.toastEl = null; } }, bad ? 5000 : 3200);
  },
  // Modaler Dialog. o: {title, text?, fields?, values?, ok?, cancel? (false = kein Abbrechen)} -> Promise(values | null)
  dialog(o) {
    return new Promise(res => {
      const vals = Object.assign({}, o.values || {});
      const box = edEl('div', { class: 'ed-modal' }, [edEl('h3', { text: o.title || '' })]);
      if (o.text) box.appendChild(edEl('p', { text: o.text }));
      if (o.fields) box.appendChild(Editor.fields(vals, o.fields, () => { }, {}));
      const bg = edEl('div', { class: 'ed-modalbg' }, box);
      const done = v => { bg.remove(); Editor.modal = null; res(v); };
      const m = Editor.modal = { ok: () => { const a = document.activeElement; if (a && bg.contains(a) && a.blur) a.blur(); done(vals); }, cancel: () => done(null) };
      const btns = edEl('div', { class: 'ed-modalbtns' });
      if (o.cancel !== false) btns.appendChild(edBtn('Abbrechen', m.cancel, 'ed-cancel'));
      btns.appendChild(edBtn(o.ok || 'OK', m.ok, 'pri ed-ok'));
      box.appendChild(btns); document.body.appendChild(bg);
      const first = box.querySelector('input,select,textarea'); if (first) { first.focus(); if (first.select) first.select(); }
    });
  },
  async confirm(text, okLabel) { return !!(await Editor.dialog({ title: 'Bitte bestätigen', text: text, ok: okLabel || 'Ja' })); },
  alert(text) { return Editor.dialog({ title: 'Hinweis', text: text, cancel: false }); },

  // --- Hilfen ------------------------------------------------------------------
  // Eigenständiges Canvas mit einem Sprite (für Listen, Vorschauen, Paletten).
  spriteCanvas(key, scale) {
    scale = scale || 1; const ok = !!DB.sprites[key], src = ok ? Gfx.get(key) : null, w = ok ? src.width : 16, h = ok ? src.height : 16;
    const c = edEl('canvas', { width: w * scale, height: h * scale, class: 'ed-prev' }), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    if (ok) x.drawImage(src, 0, 0, w * scale, h * scale);
    else { x.fillStyle = '#5a2630'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#ffb0b0'; x.font = (8 * scale) + 'px sans-serif'; x.fillText('?', 5 * scale, 11 * scale); }
    return c;
  },
  // Besucht alle Bedingungen und Aktionen des Projekts: cb('cond'|'act', objekt, ort)
  walkScripts(cb) {
    const conds = (list, w) => { for (const c of Array.isArray(list) ? list : []) if (c) cb('cond', c, w); };
    const acts = (list, w) => {
      for (const a of Array.isArray(list) ? list : []) {
        if (!a) continue; cb('act', a, w); const d = Act.defs[a.k]; if (!d) continue;
        for (const f of d.fields) { if (f.t === 'actions') acts(a[f.k], w); else if (f.t === 'conds') conds(a[f.k], w); }
      }
    };
    const rows = l => (l || []).filter(e => e && typeof e === 'object');   // beschädigte (leere) Einträge überspringen
    for (const t of rows(DB.trainers)) conds(t.cond, { page: 'trainers', id: t.id, label: 'Trainer "' + t.id + '"' });
    for (const s of rows(DB.shops)) for (const e of rows(s.stock)) conds(e.cond, { page: 'shops', id: s.id, label: 'Shop "' + s.id + '"' });
    for (const g of rows(DB.gyms)) { const w = { page: 'gyms', id: g.id, label: 'Arena "' + g.id + '"' }; conds(g.entryCond, w); acts(g.rewards, w); }
    for (const q of rows(DB.quests)) acts(q.rewards, { page: 'quests', id: q.id, label: 'Quest "' + q.id + '"' });
    for (const m of rows(DB.maps)) {
      for (const n of rows(m.npcs)) { const w = { page: 'maps', map: m.id, kind: 'npc', ent: n.id, label: 'Karte "' + m.id + '", NPC "' + n.id + '"' }; conds(n.visibleIf, w); for (const p of rows(n.pages)) { conds(p.if, w); acts(p.do, w); } }
      for (const n of rows(m.events)) { const w = { page: 'maps', map: m.id, kind: 'event', ent: n.id, label: 'Karte "' + m.id + '", Ereignis "' + n.id + '"' }; conds(n.visibleIf, w); for (const p of rows(n.pages)) { conds(p.if, w); acts(p.do, w); } }
      for (const n of rows(m.warps)) conds(n.cond, { page: 'maps', map: m.id, kind: 'warp', ent: n.id, label: 'Karte "' + m.id + '", Übergang "' + n.id + '"' });
      for (const t of rows(m.encounters)) for (const s of rows(t.slots)) conds(s.cond, { page: 'maps', map: m.id, label: 'Karte "' + m.id + '", Begegnungen' });
    }
  },
  // Alle im Projekt verwendeten Flag- und Variablennamen (für Eingabevorschläge).
  known() {
    if (Editor.cache.known) return Editor.cache.known;
    const flags = new Set(), vars = new Set(); if (DB.meta.dexFlag) flags.add(DB.meta.dexFlag);
    Editor.walkScripts((kind, o) => {
      const d = (kind === 'cond' ? Cond.defs : Act.defs)[o.k]; if (!d) return;
      for (const f of d.fields) { if (f.t === 'flag' && o[f.k]) flags.add(o[f.k]); if (f.t === 'var' && o[f.k]) vars.add(o[f.k]); }
    });
    return (Editor.cache.known = { flags: [...flags].sort(), vars: [...vars].sort() });
  },
  // Standardobjekt für eine Feldliste (neue Listeneinträge, neue Aktionen/Bedingungen).
  defaults(fields) {
    const o = {};
    for (const f of fields || []) {
      if (f.if && !f.if(o)) continue;
      if (!f.k || f.t === 'group' || f.t === 'custom' || f.t === 'ro') { if (f.t === 'group') Object.assign(o, Editor.defaults(f.fields)); continue; }
      let v;
      if (f.def !== undefined) v = typeof f.def === 'function' ? f.def() : f.def;
      else if (f.t === 'int' || f.t === 'num') v = f.opt ? undefined : 0;
      else if (f.t === 'bool') v = false;
      else if (f.t === 'ref') v = f.opt ? '' : (DB[f.ref] && DB[f.ref][0] ? DB[f.ref][0].id : '');
      else if (f.t === 'list' || f.t === 'conds' || f.t === 'actions' || f.t === 'reflist' || f.t === 'spritelist' || f.t === 'statuslist') v = [];
      else if (f.t === 'select') { const op = Editor.opts(f, o); v = op.length ? op[0][0] : ''; }
      else if (f.t === 'op') v = '>='; else if (f.t === 'dir') v = f.opt ? '' : 'down'; else if (f.t === 'layer') v = 'objects';
      else v = '';
      if (v !== undefined) edSet(o, f.k, v);
    }
    return o;
  },
  opts(f, obj) { const o = typeof f.opts === 'function' ? f.opts(obj) : f.opts || []; return o.map(x => Array.isArray(x) ? x : [x, String(x)]); },
  refOpts(table) {
    if (table === 'sprites') return Object.keys(DB.sprites).sort().map(k => [k, k]);
    return (DB[table] || []).map(e => [e.id, (e.name ? e.name + ' ' : '') + (table === 'tiles' ? '#' + e.id : '(' + e.id + ')')]);
  },
  select(options, value, onChange, opt) {
    const s = edEl('select'); let found = false;
    if (opt) s.appendChild(edEl('option', { value: '', text: '—' }));
    for (const [v, l] of options) { const o = edEl('option', { value: String(v), text: l }); if (String(v) === String(value == null ? '' : value)) { o.selected = true; found = true; } s.appendChild(o); }
    if (!found && value != null && value !== '') { const o = edEl('option', { value: String(value), text: '⚠ ' + value + ' (fehlt)' }); o.selected = true; s.appendChild(o); s.classList.add('ed-warn'); }
    else if (!found && !opt && options.length) s.selectedIndex = -1;
    s.addEventListener('change', () => { s.classList.remove('ed-warn'); onChange(s.value); });
    return s;
  },

  // --- Formular-Generator ------------------------------------------------------
  // Erzeugt die Eingabefelder für obj gemäss Feldliste. onChange(feld) nach jeder Änderung.
  // ctx: {inline?, mapId?, rerender?()} – rerender wird bei Feldern mit "re: true" aufgerufen.
  fields(obj, fields, onChange, ctx) {
    ctx = ctx || {}; const box = edEl('div', { class: ctx.inline ? 'ed-inl' : '' });
    for (const f of fields) {
      if (f.if && !f.if(obj)) continue;
      try { const el = Editor.field(obj, f, onChange, ctx); if (el) box.appendChild(el); }
      catch (e) { console.error(e); box.appendChild(edEl('div', { class: 'ed-err', text: 'Feld "' + (f.label || f.k) + '": ' + e.message })); }
    }
    return box;
  },
  // Ein Feld. Typen: text, area, int, num, bool, select, ref, sprite, types, list, reflist, spritelist, statuslist,
  // cures, conds, actions, op, flag, var, npc, dir, layer, path, group, ro, h (Überschrift), custom
  field(obj, f, onChange, ctx) {
    const t = f.t || 'text', val = f.k ? edGet(obj, f.k) : undefined;
    const set = v => { edSet(obj, f.k, v); onChange(f); if (f.re && ctx.rerender) ctx.rerender(); };
    if (t === 'h') return edEl('div', { class: 'ed-h3', text: f.label });
    let input, block = false;
    if (t === 'custom') { input = f.render(obj, () => { onChange(f); if (f.re && ctx.rerender) ctx.rerender(); }, ctx); block = !!f.block; }
    else if (t === 'group') { input = Editor.fields(obj, f.fields, onChange, Object.assign({}, ctx, { inline: true })); }
    else if (t === 'ro') input = edEl('span', { class: 'ed-hint', text: String(val == null ? '' : val) });
    else if (t === 'text' || t === 'path') { input = edEl('input', { type: 'text', value: val == null ? '' : String(val), placeholder: f.ph || (t === 'path' ? 'z.B. UULD' : ''), onchange: e => set(e.target.value) }); if (f.w) input.style.width = f.w + 'px'; else if (!ctx.inline) input.style.width = '100%'; }
    else if (t === 'area' || t === 'lines') { input = edEl('textarea', { value: U.lines(val), rows: f.rows || 3, onchange: e => set(e.target.value) }); block = !!ctx.inline; }
    else if (t === 'int' || t === 'num') {
      input = edEl('input', { type: 'number', step: t === 'int' ? '1' : 'any', value: val == null ? '' : String(val), onchange: e => { let v = t === 'int' ? parseInt(e.target.value, 10) : parseFloat(e.target.value); if (v !== v) { if (f.opt) { set(undefined); return; } v = 0; } if (f.min != null) v = Math.max(f.min, v); if (f.max != null) v = Math.min(f.max, v); e.target.value = v; set(v); } });
      if (f.min != null) input.min = f.min; if (f.max != null) input.max = f.max;
    }
    else if (t === 'bool') input = edEl('input', { type: 'checkbox', checked: f.def === true && val === undefined ? true : !!val, onchange: e => set(e.target.checked) });
    else if (t === 'select') input = Editor.select(Editor.opts(f, obj), val, v => set(f.numeric ? +v : v), f.opt);
    else if (t === 'op') input = Editor.select(Object.keys(OPS).map(o => [o, o]), val || '>=', set);
    else if (t === 'dir') input = Editor.select(DIR_LIST.map(d => [d, DIR_LABEL[d]]), val, set, f.opt);
    else if (t === 'layer') input = Editor.select([['ground', 'Boden'], ['deco', 'Dekoration'], ['objects', 'Objekte']], val || 'objects', set);
    else if (t === 'ref') {
      input = Editor.select(Editor.refOpts(f.ref), f.ref === 'tiles' && !val ? '' : val, v => set(f.ref === 'tiles' ? (v === '' ? 0 : +v) : v), f.opt);
      if (f.ref === 'songs' || f.ref === 'sfx') input = edEl('span', { style: 'display:inline-flex;gap:4px' }, [input, edBtn('♪', () => { const id = edGet(obj, f.k); Sound.unlock(); if (f.ref === 'sfx') Sound.sfx(id); else if (Sound.curId === id) Sound.stopSong(); else Sound.playSong(id); }, 'sm', 'Anhören / Stopp')]);
      if (f.ref === 'charsets') { const cs = Data.charset(val); input = edEl('span', { style: 'display:inline-flex;gap:6px;align-items:center' }, [input, cs ? Editor.spriteCanvas((cs.d || [])[0], 2) : null]); f = Object.assign({}, f, { re: true }); }
    }
    else if (t === 'flag' || t === 'var' || t === 'npc') {
      const id = 'ed-dl-' + t + (t === 'npc' ? '-' + (ctx.mapId || '') : ''), known = Editor.known();
      let list = t === 'flag' ? known.flags : t === 'var' ? known.vars : ((Data.map(ctx.mapId) || {}).npcs || []).map(n => n.id);
      let dl = document.getElementById(id); if (!dl) { dl = edEl('datalist', { id: id }); Editor.root.appendChild(dl); }
      dl.innerHTML = ''; for (const v of list) dl.appendChild(edEl('option', { value: v }));
      input = edEl('input', { type: 'text', value: val == null ? '' : String(val), placeholder: t === 'flag' ? 'flag_name' : t === 'var' ? 'variable' : 'NPC-ID', onchange: e => set(e.target.value.trim()) }); input.setAttribute('list', id); input.style.width = '130px';
    }
    else if (t === 'sprite') input = Editor.spriteField(obj, f, set, ctx);
    else if (t === 'types') {
      const arr = Array.isArray(val) ? val.slice() : []; const o = Editor.refOpts('types');
      input = edEl('span', { style: 'display:inline-flex;gap:6px' }, [Editor.select(o, arr[0], v => { arr[0] = v; set(arr.filter(Boolean)); }), Editor.select(o, arr[1] || '', v => { arr[1] = v; set(arr.filter(Boolean)); }, true)]);
    }
    else if (t === 'statuslist' || t === 'cures') {
      const all = val === 'all', arr = Array.isArray(val) ? val.slice() : [];
      input = edEl('span', { class: 'ed-chips' });
      if (t === 'cures') input.appendChild(edEl('label', {}, [edEl('input', { type: 'checkbox', checked: all, onchange: e => { set(e.target.checked ? 'all' : []); if (ctx.rerender) ctx.rerender(); } }), ' alle']));
      if (!all) for (const s in STATUS) input.appendChild(edEl('label', {}, [edEl('input', { type: 'checkbox', checked: arr.includes(s), onchange: e => { const i = arr.indexOf(s); if (e.target.checked && i < 0) arr.push(s); if (!e.target.checked && i >= 0) arr.splice(i, 1); set(arr.slice()); } }), ' ' + STATUS[s].name]));
    }
    else if (t === 'reflist' || t === 'spritelist') { input = Editor.chipList(obj, f, onChange, t === 'spritelist' ? 'sprites' : f.ref); block = !!ctx.inline; }
    else if (t === 'list') { input = Editor.listField(obj, f, onChange, ctx); block = true; }
    else if (t === 'conds') { input = Editor.condList(obj, f, onChange, ctx); block = true; }
    else if (t === 'actions') { input = Editor.actionList(obj, f, onChange, ctx); block = true; }
    else input = edEl('span', { class: 'ed-err', text: 'Unbekannter Feldtyp ' + t });
    if (f.label === '' || f.label == null && t === 'custom') return input;
    const row = edEl('div', { class: 'ed-f' + (block || f.block ? ' blk' : '') }, [edEl('label', { text: f.label || f.k, title: f.help || '' }), edEl('div', { class: 'ed-v' }, input)]);
    if (f.help && !ctx.inline) row.lastChild.appendChild(edEl('span', { class: 'ed-hint', text: f.help }));
    return row;
  },
  spriteField(obj, f, set, ctx) {
    const val = edGet(obj, f.k), wrap = edEl('span', { style: 'display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap' });
    const keys = Object.keys(DB.sprites).filter(k => !f.prefix || k.indexOf(f.prefix) === 0 || k === val).sort();
    const sp = DB.sprites[val], sc = sp ? Math.max(1, Math.min(3, Math.floor(48 / Math.max(sp.w, sp.h)))) : 2;
    wrap.appendChild(Editor.spriteCanvas(val, sc));
    wrap.appendChild(Editor.select(keys.map(k => [k, k]), val, v => { set(v); if (ctx.rerender) ctx.rerender(); }, f.opt !== false));
    if (sp) wrap.appendChild(edBtn('Zeichnen', () => Editor.go({ page: 'pixel', sprite: val }), 'sm', 'Im Pixel-Editor öffnen'));
    wrap.appendChild(edBtn('Neu…', async () => {
      const r = await Editor.dialog({ title: 'Neues Sprite', fields: [{ k: 'key', label: 'Name (Schlüssel)', t: 'text' }, { k: 'w', label: 'Breite', t: 'int', min: 1, max: 160 }, { k: 'h', label: 'Höhe', t: 'int', min: 1, max: 144 }], values: { key: (f.prefix || 's_') + 'neu' + (Object.keys(DB.sprites).length + 1), w: f.w0 || 16, h: f.h0 || 16 } });
      if (!r) return; const key = Editor.cleanId(r.key); if (!key || DB.sprites[key]) { Editor.toast('Name ungültig oder bereits vergeben.', true); return; }
      DB.sprites[key] = Editor.blankSprite(r.w, r.h); set(key); Editor.go({ page: 'pixel', sprite: key });
    }, 'sm'));
    return wrap;
  },
  blankSprite(w, h) { w = U.clamp(w | 0, 1, 160); h = U.clamp(h | 0, 1, 144); return { w: w, h: h, px: new Array(h).fill('.'.repeat(w)) }; },
  cleanId(s) { return String(s || '').trim().replace(/[^\w\-]/g, '_'); },
  // Liste einfacher Verweise (IDs) als "Chips".
  chipList(obj, f, onChange, table) {
    const wrap = edEl('span', { class: 'ed-chips' });
    const draw = () => {
      wrap.innerHTML = ''; let arr = edGet(obj, f.k); if (!Array.isArray(arr)) { arr = []; edSet(obj, f.k, arr); }
      arr.forEach((id, i) => {
        const e = table === 'sprites' ? null : (Data.idx[table] || {})[id], ok = table === 'sprites' ? !!DB.sprites[id] : !!e;
        wrap.appendChild(edEl('span', { class: 'ed-chip' + (ok ? '' : ' ed-warn') }, [table === 'sprites' && ok ? Editor.spriteCanvas(id, 1) : null, (e && e.name) || id, edEl('button', { type: 'button', text: '✕', onclick: () => { arr.splice(i, 1); onChange(f); draw(); } })]));
      });
      const add = Editor.select([['', '+ hinzufügen…']].concat(Editor.refOpts(table)), '', v => { if (v) { arr.push(v); onChange(f); draw(); } });
      wrap.appendChild(add);
    };
    draw(); return wrap;
  },
  // Liste von Objekten mit Unterfeldern (f.of). f.block = Zeilen untereinander statt nebeneinander.
  listField(obj, f, onChange, ctx) {
    const wrap = edEl('div', { class: 'ed-lst' });
    const draw = () => {
      wrap.innerHTML = ''; let arr = edGet(obj, f.k); if (!Array.isArray(arr)) { arr = []; edSet(obj, f.k, arr); }
      arr.forEach((it, i) => {
        if (it == null || typeof it !== 'object') { arr[i] = it = Editor.defaults(f.of); }
        const body = edEl('div', { class: 'ed-rowbody' });
        const fill = () => { body.innerHTML = ''; if (f.rowTitle) body.appendChild(edEl('div', { class: 'ed-hint', text: f.rowTitle(it, i) })); body.appendChild(Editor.fields(it, f.of, onChange, Object.assign({}, ctx, { inline: !f.block, rerender: refill }))); };
        // Nach Änderung eines "re"-Feldes (z.B. Effektart): neu sichtbare Felder mit Standardwerten füllen.
        const refill = () => { for (const sf of f.of) if (sf.k && !sf.opt && (!sf.if || sf.if(it)) && edGet(it, sf.k) === undefined) { const d = edGet(Editor.defaults([Object.assign({}, sf, { if: null })]), sf.k); if (d !== undefined) edSet(it, sf.k, d); } fill(); };
        fill();
        wrap.appendChild(edEl('div', { class: 'ed-row' }, [body, Editor.rowButtons(arr, i, () => { onChange(f); draw(); })]));
      });
      wrap.appendChild(edBtn('+ ' + (f.add || 'Eintrag'), () => { arr.push(f.make ? f.make(obj) : Editor.defaults(f.of)); onChange(f); draw(); }, 'sm'));
    };
    draw(); return wrap;
  },
  rowButtons(arr, i, after) {
    return edEl('div', { class: 'ed-rowbtns' }, [
      edBtn('↑', () => { if (i > 0) { const t = arr[i - 1]; arr[i - 1] = arr[i]; arr[i] = t; after(); } }, 'sm', 'nach oben'),
      edBtn('↓', () => { if (i < arr.length - 1) { const t = arr[i + 1]; arr[i + 1] = arr[i]; arr[i] = t; after(); } }, 'sm', 'nach unten'),
      edBtn('✕', () => { arr.splice(i, 1); after(); }, 'sm danger', 'entfernen')
    ]);
  },
  kindSelect(defs, value, onChange, placeholder) {
    const o = Object.keys(defs).map(k => [k, defs[k].label || k]);
    return Editor.select(placeholder ? [['', placeholder]].concat(o) : o, value, onChange);
  },
  // Bedingungsliste (alle müssen erfüllt sein). Formulare entstehen aus Cond.defs[art].fields.
  condList(obj, f, onChange, ctx) {
    const wrap = edEl('div', { class: 'ed-lst' });
    const draw = () => {
      wrap.innerHTML = ''; let arr = edGet(obj, f.k); if (!Array.isArray(arr)) { arr = []; edSet(obj, f.k, arr); }
      if (!arr.length) wrap.appendChild(edEl('span', { class: 'ed-hint', text: f.empty || '(keine Bedingung – immer erfüllt) ' }));
      arr.forEach((c, i) => {
        if (!c || typeof c !== 'object') { arr[i] = c = { k: 'flag', flag: '' }; }
        const def = Cond.defs[c.k], body = edEl('div', { class: 'ed-rowbody ed-inl' });
        body.appendChild(Editor.kindSelect(Cond.defs, c.k, v => { arr[i] = Object.assign({ k: v }, Editor.defaults(Cond.defs[v].fields), c.not ? { not: true } : {}); onChange(f); draw(); }));
        body.appendChild(edEl('label', { title: 'Bedingung umkehren' }, [edEl('input', { type: 'checkbox', checked: !!c.not, onchange: e => { if (e.target.checked) c.not = true; else delete c.not; onChange(f); } }), ' NICHT']));
        if (def) body.appendChild(Editor.fields(c, def.fields, onChange, Object.assign({}, ctx, { inline: true })));
        else body.appendChild(edEl('span', { class: 'ed-err', text: 'Unbekannte Bedingung "' + c.k + '"' }));
        wrap.appendChild(edEl('div', { class: 'ed-row' }, [body, edEl('div', { class: 'ed-rowbtns' }, edBtn('✕', () => { arr.splice(i, 1); onChange(f); draw(); }, 'sm danger'))]));
      });
      wrap.appendChild(Editor.kindSelect(Cond.defs, '', v => { if (!v) return; arr.push(Object.assign({ k: v }, Editor.defaults(Cond.defs[v].fields))); onChange(f); draw(); }, '+ Bedingung…'));
    };
    draw(); return wrap;
  },
  // Aktionsliste (wird der Reihe nach ausgeführt). Verschachtelte Listen entstehen rekursiv.
  actionList(obj, f, onChange, ctx) {
    const wrap = edEl('div', { class: 'ed-lst' });
    const draw = () => {
      wrap.innerHTML = ''; let arr = edGet(obj, f.k); if (!Array.isArray(arr)) { arr = []; edSet(obj, f.k, arr); }
      arr.forEach((a, i) => {
        if (!a || typeof a !== 'object') { arr[i] = a = { k: 'say', text: '' }; }
        const def = Act.defs[a.k], body = edEl('div', { class: 'ed-actbody' });
        const fill = () => { body.innerHTML = ''; if (def) body.appendChild(Editor.fields(a, def.fields, onChange, Object.assign({}, ctx, { inline: false, rerender: fill }))); else body.appendChild(edEl('span', { class: 'ed-err', text: 'Unbekannte Aktion "' + a.k + '" – bitte Art neu wählen oder löschen.' })); };
        fill();
        const head = edEl('div', { class: 'ed-acthead' }, [edEl('b', { text: (i + 1) + '.' }),
          Editor.kindSelect(Act.defs, a.k, v => { arr[i] = Object.assign({ k: v }, Editor.defaults(Act.defs[v].fields)); onChange(f); draw(); }),
          edBtn('⧉', () => { arr.splice(i + 1, 0, U.clone(a)); onChange(f); draw(); }, 'sm', 'duplizieren'), Editor.rowButtons(arr, i, () => { onChange(f); draw(); })]);
        wrap.appendChild(edEl('div', { class: 'ed-act' }, [head, body]));
      });
      wrap.appendChild(Editor.kindSelect(Act.defs, '', v => { if (!v) return; arr.push(Object.assign({ k: v }, Editor.defaults(Act.defs[v].fields))); onChange(f); draw(); }, '+ Aktion hinzufügen…'));
    };
    draw(); return wrap;
  }
};
