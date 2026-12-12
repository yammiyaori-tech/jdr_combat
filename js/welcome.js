 const welcomeScreen = document.getElementById('welcome-screen');

  // Vérifie si l'écran a déjà été validé durant cette session
  if (sessionStorage.getItem('pwa_started') === 'true') {
    welcomeScreen.remove();
  } else {
    welcomeScreen.addEventListener('click', () => {
      // Mémorise le clic pour toute la durée de la session
      sessionStorage.setItem('pwa_started', 'true');

      // Lance la disparition en fondu
      welcomeScreen.classList.add('fade-out');

      // Supprime l'élément après l'animation
      setTimeout(() => {
        welcomeScreen.remove();
      }, 500);
    });
  }
