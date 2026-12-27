{
  const $ = id => document.getElementById(id), viagem = $('viagem');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');

  /* Entrar: a câmera anda sozinha até a sala. Rolar ou tocar interrompe */
  let quadro = 0;
  const para = () => { cancelAnimationFrame(quadro); quadro = 0; };
  const fim = () => viagem.offsetTop + viagem.offsetHeight - innerHeight;
  const entra = direto => {
    para();
    if (direto) return scrollTo(0, fim());
    const de = scrollY, t0 = performance.now(), dura = 3200 * (1 - de / fim());
    const anda = t => {
      const x = Math.min(1, (t - t0) / dura);
      scrollTo(0, de + (fim() - de) * (x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2));
      quadro = x < 1 ? requestAnimationFrame(anda) : 0;
    };
    quadro = requestAnimationFrame(anda);
  };
  $('entrar').addEventListener('click', () => entra(false));
  $('atalho').addEventListener('click', e => { e.preventDefault(); entra(true); $('links').querySelector('a').focus({ preventScroll: true }); });
  let mexeu = false;
  for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(e, () => { mexeu = true; para(); }, { passive: true });

  /* Abre sozinha depois de um instante, se a pessoa ainda não mexeu */
  addEventListener('cena-pronta', () => setTimeout(() => {
    if (!mexeu && !calmo.matches && scrollY < 10) entra(false);
  }, 1500), { once: true });

  /* O progresso da câmera liga e desliga cada parte */
  const segue = p => {
    viagem.classList.toggle('caminho', p > .12);
    viagem.classList.toggle('chegando', p > .6);
    viagem.classList.toggle('dentro', p > .85);
    $('nivel').textContent = p > .9 ? 'Você entrou' : p > .12 ? 'Entrando' : 'Lá fora';
  };
  viagem.addEventListener('scrub', e => segue(e.detail.p));
  segue(parseFloat(viagem.style.getPropertyValue('--p')) || 0);

  /* Próxima live, sempre no horário de Brasília */
  const hhmm = h => String(h).padStart(2, '0') + ':00';
  const live = () => {
    const p = {}, { horas, duracao } = window.LIVES;
    for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date())) p[x.type] = +x.value;
    const m = p.hour * 60 + p.minute, prox = horas.find(h => h * 60 > m);
    $('aviso-live').textContent = horas.some(h => m >= h * 60 && m < h * 60 + duracao) ? 'É hora da live, entre agora'
      : prox === undefined ? `Próxima live: amanhã, ${hhmm(horas[0])}` : `Próxima live: hoje, ${hhmm(prox)}`;
  };
  live();
  setInterval(live, 20000);
}
