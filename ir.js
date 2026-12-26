if (window.mountApp) { if (session.get()) mountApp(); else location.replace('./'); }
else if (session.get()) location.replace('app.html');
else mountRegistro(() => { location.href = 'app.html'; });
