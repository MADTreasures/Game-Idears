
// ===== [99] START ============================================================
// Muss der letzte Abschnitt bleiben: startet die Engine, sobald das Dokument (inkl. Daten-Script) geladen ist.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => Engine.boot()); else Engine.boot();
