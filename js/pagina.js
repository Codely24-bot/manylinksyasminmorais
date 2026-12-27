{
  /* Próxima live, sempre no horário de Brasília */
  const aviso = document.getElementById('aviso-live'), hhmm = h => String(h).padStart(2, '0') + ':00';
  const live = () => {
    const p = {}, { horas, duracao } = window.LIVES;
    for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date())) p[x.type] = +x.value;
    const m = p.hour * 60 + p.minute, prox = horas.find(h => h * 60 > m);
    aviso.textContent = horas.some(h => m >= h * 60 && m < h * 60 + duracao) ? 'É hora da live, entre agora'
      : prox === undefined ? `Próxima live: amanhã, ${hhmm(horas[0])}` : `Próxima live: hoje, ${hhmm(prox)}`;
  };
  live();
  setInterval(live, 20000);
}
