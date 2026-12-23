/**
 * 應用程式進入點 (Bootstrap)
 */
document.addEventListener('DOMContentLoaded', () => {
  const state = new window.AppState(window.MENU_DATA);
  const sound = new window.SoundEngine();
  const api = new window.GasApiClient(state);

  const app = new window.UI.AppController({ state, api, sound });
  app.init();
});
