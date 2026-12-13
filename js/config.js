/* ==========================================================
   CONFIGURACIÓN DE LA INVITACIÓN
   Aquí se cambian los datos sin tocar el diseño.
   (Los textos largos —bienvenida, regalos, despedida— están
   en index.html, marcados con comentarios "TEXTO EDITABLE")
   ========================================================== */
window.INVITACION = {
  // URL del Google Apps Script (termina en /exec)
  api: 'https://script.google.com/macros/s/AKfycbw8EzCQp3Vg4wrFMVahpa2cqr5jiGU1rILxfvHdwkWZ5UMnChtFwCX2O9Q1Vsy9mBJS/exec',

  quinceanera: 'Monse',
  mama: 'Stella Cordero Badilla',

  // Fecha y hora del evento (hora de Costa Rica, -06:00)
  fechaEvento: '2027-01-30T16:00:00-06:00',
  fechaTexto: 'Sábado 30 de enero, 2027',
  horaTexto: '4:00 p.m.',
  fechaLimiteTexto: '15 de enero de 2027',

  lugar: {
    nombre: 'Mi Rancho',
    direccion: 'De la plaza de deportes de Patarrá, 200 m al sur y 300 m al oeste',
    mapa: 'https://maps.app.goo.gl/PJDGRhJg9JEDB6hU9'
  },

  // Para el botón "Agregar a mi calendario" (en hora UTC: 4:00 p.m. CR = 22:00 UTC)
  calendario: {
    titulo: 'XV años de Monse',
    inicio: '20270130T220000Z',
    fin: '20270131T050000Z' // 11:00 p.m. hora CR (aproximado)
  },

  sinpe: {
    numero: '60487318',
    mostrar: '6048 7318',
    // WhatsApp para avisar de la transferencia (506 + número). Déjalo '' para ocultar el botón.
    whatsapp: '50660487318'
  },

  musica: {
    principal: 'assets/musica/perfect.mp3',
    fiesta: 'assets/musica/fiesta.mp3'
  }
};
