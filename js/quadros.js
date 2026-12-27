/* Cena desenhada quadro a quadro num canvas, no ritmo do scroll.
   Não usa <video>, então não depende do reprodutor de cada navegador ou aplicativo. */
{
  const TOTAL = 100, viagem = document.getElementById('viagem'), tela = document.getElementById('tela');
  const ctx = tela.getContext('2d'), fotos = [];
  let alvo = 0, visto = null;

  const desenha = () => {
    let perto = null;
    for (let d = 0; d < TOTAL && !perto; d++) perto = fotos[alvo - d] || fotos[alvo + d];
    if (!perto || perto === visto) return;
    visto = perto;
    ctx.drawImage(perto, 0, 0, tela.width, tela.height);
  };
  const mira = p => { alvo = Math.round(p * (TOTAL - 1)); desenha(); };
  viagem.addEventListener('scrub', e => mira(e.detail.p));
  mira(parseFloat(viagem.style.getPropertyValue('--p')) || 0);

  /* São 4 partes: a 0 traz os quadros 0, 4, 8..., a 1 traz 1, 5, 9... A cena já anda com a primeira */
  const parte = async k => {
    const lista = await (await fetch(`cena/parte${k}.json`)).json();
    await Promise.all(lista.map(async (dado, n) => {
      const f = new Image();
      f.src = dado;
      try { await f.decode(); fotos[k + n * 4] = f; desenha(); } catch {}
    }));
  };
  const avisa = () => dispatchEvent(new Event('cena-pronta'));
  parte(0).then(() => parte(2)).then(avisa, avisa).then(() => Promise.allSettled([parte(1), parte(3)]));
}
