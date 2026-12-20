/*
 * Rightful ID theme boot (console).
 *
 * Loaded by index.html as a same-origin <script src>, before Angular starts,
 * so the first paint already has the right theme. The console is served with
 * script-src 'self' 'unsafe-eval' (no inline scripts), which allows this file.
 *
 * Shared contract with the login app and My Account:
 *   modes: system | light | dark | amoled
 *   stored in cookie rid_theme (Domain=.rightfulstack.com on that domain),
 *   localStorage rid_theme as fallback.
 * The console's older preference (localStorage "theme": dark-theme/light-theme)
 * is used only when neither exists.
 *
 * ThemeService (src/app/services/theme.service.ts) applies the same rules once
 * the app runs and keeps following the system setting while on "system".
 */
(function () {
  var MODES = ['system', 'light', 'dark', 'amoled'];
  function valid(v) {
    return MODES.indexOf(v) !== -1 ? v : null;
  }
  function readCookie() {
    try {
      var parts = document.cookie ? document.cookie.split(';') : [];
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i].trim();
        if (p.indexOf('rid_theme=') === 0) {
          return valid(decodeURIComponent(p.substring(10)));
        }
      }
    } catch (e) {}
    return null;
  }
  function readLocal(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }
  var mode = readCookie() || valid(readLocal('rid_theme'));
  if (!mode) {
    var legacy = readLocal('theme');
    mode = legacy === 'light-theme' ? 'light' : legacy === 'dark-theme' ? 'dark' : 'system';
  }
  var prefersDark = false;
  try {
    prefersDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  } catch (e) {}
  var dark = mode === 'dark' || mode === 'amoled' || (mode === 'system' && prefersDark);
  var root = document.documentElement;
  root.classList.toggle('dark', dark);
  root.classList.toggle('amoled', mode === 'amoled');
  root.setAttribute('data-theme', mode === 'amoled' ? 'amoled' : dark ? 'dark' : 'light');
  root.setAttribute('data-theme-mode', mode);
})();
