/* pm-setup.js – bindet die gemeinsame peppigminze-Leiste (pm-kit.js) an GAINFORGE an:
   Rück-Link zum Hub und das einheitliche Anleitungs-Fenster.
   - Login-Bildschirm: oben als schwebende Leiste (wer vom Hub kommt, findet so zurück)
   - In der App: als ruhige Zeile unter den Kacheln (die Kopfzeile ist schon voll)
   GAINFORGE hat keinen Ton, deshalb gibt es keinen Ton-Knopf. */
(function () {
  'use strict';
  if (!window.PMKit) return;

  function shown(id) {
    var el = document.getElementById(id);
    return !!el && !el.hidden;
  }

  var THEME = {
    bg: '#02040a',
    surface: '#0b1324',
    text: '#dbe7ff',
    muted: 'rgba(210, 224, 250, 0.72)',
    accent: 'var(--c)', // folgt der in den Einstellungen gewählten Akzentfarbe
    onAccent: '#01070a',
    line: 'rgba(150, 200, 255, 0.14)',
    lineStrong: 'rgba(150, 200, 255, 0.26)',
    font: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
    mono: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
    head: "'Orbitron', ui-monospace, 'SF Mono', Menlo, monospace",
    radius: 9,
  };

  var INFO = {
    title: 'So funktioniert GAINFORGE',
    intro: 'Persönliches Life-Dashboard im HUD-Look: Training, Gewicht, Fortschritt, Tagesplaner und Projekte an einem Ort.',
    sections: [
      {
        h: 'Konto',
        p: 'GAINFORGE speichert in deinem peppigminze-Konto. Es gilt für alle Apps auf peppigminze.com. Wer schon ein GAINFORGE-Konto hatte, meldet sich gleich an wie bisher: die Daten ziehen beim ersten Login automatisch mit. Passwort mindestens 6 Zeichen.',
      },
      {
        h: 'Bereiche',
        keys: [
          ['Training', 'Sätze loggen (kg × Wdh.), Übungen und Vorlagen verwalten'],
          ['Gewicht', 'Morgengewicht mit Wochen-Durchschnitt und Bulk/Cut-Plan'],
          ['Fortschritt', 'Charts pro Übung und Plateau-Radar'],
          ['Heute', 'Tagesplaner mit Aufgaben'],
          ['Projekte', 'Eigene Projekte mit Aufgaben, Teilschritten und Zielen'],
        ],
      },
      {
        h: 'Tipps',
        list: [
          'Tippe auf eine Kachel, um die Details zu öffnen.',
          'Der Knopf >_ öffnet das Terminal, z. B. «gewicht 78.6», «status» oder «help».',
          'GAINFORGE funktioniert auch offline und synchronisiert, sobald du wieder online bist.',
        ],
      },
    ],
  };

  // Vor dem Login: schwebende Leiste oben
  window.pmKit = PMKit.mount({
    id: 'gainforge',
    name: 'GAINFORGE',
    theme: THEME,
    mode: function () {
      return shown('authScreen') || shown('migrateScreen') ? 'home' : 'off';
    },
    info: INFO,
  });

  // In der App: Zeile unter den Kacheln
  var foot = document.getElementById('pmFoot');
  if (foot) {
    window.pmKitApp = PMKit.mount({
      id: 'gainforge',
      name: 'GAINFORGE',
      container: foot,
      plain: true,
      theme: THEME,
      mode: 'home',
      info: INFO,
    });
  }
})();
