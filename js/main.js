/* ======================================================
   Ports of Call – Entry Point
   ====================================================== */

document.addEventListener('DOMContentLoaded', () => {
  UI.initTitle();

  document.getElementById('btn-new-game').onclick = () => UI.showPortSelection();

  document.getElementById('btn-broker').onclick = () => UI.showBroker();
  document.getElementById('btn-office').onclick = () => UI.showOffice();
  document.getElementById('btn-advance-day').onclick = () => UI.doAdvanceDay();
  document.getElementById('btn-advance-week').onclick = () => UI.doAdvanceWeek();

  document.getElementById('modal-overlay').onclick = (e) => {
    if (e.target.id === 'modal-overlay') UI.closeModal();
  };

  window.addEventListener('resize', () => {
    if (document.getElementById('game-screen').classList.contains('active')) {
      UI.resizeMap();
    }
  });
});
