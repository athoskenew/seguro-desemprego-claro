(function () {
  'use strict';

  var PISO = 1518.00;
  var F1 = 2138.76;
  var F2 = 3564.96;
  var BASE_F2 = 1711.01;
  var TETO = 2424.11;

  function $(id) { return document.getElementById(id); }

  function num(el, fallback) {
    if (!el) return fallback || 0;
    var s = String(el.value == null ? '' : el.value).trim();
    if (!s) return fallback || 0;
    s = s.replace(/[R$\s%]/g, '');
    if (s.indexOf(',') !== -1) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    }
    var n = parseFloat(s);
    return isFinite(n) ? n : (fallback || 0);
  }

  function brl(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function calcParcela(media) {
    if (media <= 0) return { val: 0, faixa: 'Informe os salários' };
    if (media <= F1) {
      return {
        val: Math.max(PISO, Math.round(media * 0.80 * 100) / 100),
        faixa: 'Faixa 1 (80% da média · piso R$ 1.518,00)'
      };
    }
    if (media <= F2) {
      return {
        val: Math.round((BASE_F2 + (media - F1) * 0.50) * 100) / 100,
        faixa: 'Faixa 2 (R$ 1.711,01 + 50% do excedente)'
      };
    }
    return { val: TETO, faixa: 'Faixa 3 (Teto oficial R$ 2.424,11)' };
  }

  function calcQtd(vez, meses) {
    if (vez === 1) {
      if (meses < 12) return { qtd: 0, min: 12 };
      return { qtd: meses < 24 ? 4 : 5, min: 12 };
    }
    if (vez === 2) {
      if (meses < 9) return { qtd: 0, min: 9 };
      if (meses < 12) return { qtd: 3, min: 9 };
      return { qtd: meses < 24 ? 4 : 5, min: 9 };
    }
    if (meses < 6) return { qtd: 0, min: 6 };
    if (meses < 12) return { qtd: 3, min: 6 };
    return { qtd: meses < 24 ? 4 : 5, min: 6 };
  }

  function setModo(modo) {
    var pV = $('panel-valor');
    var pD = $('panel-direito');
    if (pV) pV.hidden = (modo !== 'valor');
    if (pD) pD.hidden = (modo !== 'direito');
    calcular();
  }

  function calcular() {
    var seg = $('modo-seg');
    var modo = seg ? (seg.value || 'valor') : 'valor';

    if (modo === 'valor') {
      var s1 = Math.max(0, num($('s-1'), 2800));
      var s2 = Math.max(0, num($('s-2'), 2800));
      var s3 = Math.max(0, num($('s-3'), 2800));
      var media = Math.round(((s1 + s2 + s3) / 3) * 100) / 100;
      var vez = Math.max(1, Math.min(3, Math.round(num($('s-vez'), 1))));
      var meses = Math.max(0, Math.min(60, Math.round(num($('s-meses'), 18))));

      var pObj = calcParcela(media);
      var qObj = calcQtd(vez, meses);
      var total = Math.round((pObj.val * qObj.qtd) * 100) / 100;

      if (qObj.qtd === 0) {
        $('res-label').textContent = 'Tempo mínimo ainda não atingido';
        $('res-valor').textContent = '0 parcelas';
        $('res-sub').textContent = 'Para a ' + vez + 'ª solicitação são exigidos pelo menos ' + qObj.min + ' meses trabalhados';
      } else {
        $('res-label').textContent = 'Valor de cada parcela (' + qObj.qtd + '×)';
        $('res-valor').textContent = brl(pObj.val);
        $('res-sub').textContent = 'Total estimado: ' + brl(total) + ' em ' + qObj.qtd + ' parcelas mensais';
      }

      $('card-1-lbl').textContent = 'Total a receber';
      $('card-1-val').textContent = brl(total);
      $('card-1-sub').textContent = qObj.qtd > 0 ? (qObj.qtd + ' parcelas de ' + brl(pObj.val)) : ('Mínimo: ' + qObj.min + ' meses');

      $('card-2-lbl').textContent = 'Média salarial (3 meses)';
      $('card-2-val').textContent = brl(media);
      $('card-2-sub').textContent = pObj.faixa;

      $('det-1-lbl').textContent = 'Parcelas previstas';
      $('det-1-val').textContent = qObj.qtd > 0 ? (qObj.qtd + ' parcelas (' + vez + 'ª solicitação · ' + meses + ' meses)') : 'Sem direito por tempo mínimo';

      $('det-2-lbl').textContent = 'Faixa CODEFAT aplicada';
      $('det-2-val').textContent = pObj.faixa;

      $('det-3-lbl').textContent = 'Prazo para solicitar';
      $('det-3-val').textContent = 'Do 7º ao 120º dia após a dispensa';

      $('det-4-lbl').textContent = 'Canal oficial';
      $('det-4-val').textContent = 'App Carteira de Trabalho Digital ou gov.br';

      $('res-note').textContent = 'O benefício é pago em parcelas mensais (isento de IR e INSS). Confira se você não possui CNPJ ativo com faturamento ou outro benefício previdenciário incompatível.';

      if (window.SeguroVisual) {
        window.SeguroVisual.render($('fig'), { qtd: qObj.qtd, parcela: qObj.qtd > 0 ? pObj.val : 0 });
      }
    } else {
      var vez2 = Math.max(1, Math.min(3, Math.round(num($('d-vez'), 1))));
      var meses2 = Math.max(0, Math.min(60, Math.round(num($('d-meses'), 18))));
      var motivo = $('d-motivo') ? ($('d-motivo').value || 'sem_justa') : 'sem_justa';

      var qObj2 = calcQtd(vez2, meses2);
      var motivoOk = (motivo === 'sem_justa' || motivo === 'indireta');
      var temDireito = motivoOk && qObj2.qtd > 0;
      var qtdFinal = temDireito ? qObj2.qtd : 0;

      var motivoMsg = {
        sem_justa: 'Dispensa sem justa causa garante acesso se cumprir os meses mínimos.',
        indireta: 'Rescisão indireta reconhecida na Justiça dá os mesmos direitos da dispensa sem justa causa.',
        pedido: 'Pedido de demissão ou justa causa não dá direito ao seguro-desemprego.',
        acordo: 'No acordo consensual (art. 484-A CLT) há saque de 80% do FGTS, mas não há seguro-desemprego.'
      }[motivo] || '';

      $('res-label').textContent = 'Resultado da verificação';
      $('res-valor').textContent = temDireito ? ('Atende aos critérios (' + qtdFinal + ' parcelas)') : 'Fora dos critérios informados';
      $('res-sub').textContent = temDireito
        ? ('Cumpre o requisito da ' + vez2 + 'ª solicitação (' + meses2 + ' meses ≥ ' + qObj2.min + ' meses)')
        : (!motivoOk ? motivoMsg : ('Faltam ' + (qObj2.min - meses2) + ' meses para o mínimo de ' + qObj2.min + ' meses na ' + vez2 + 'ª vez'));

      $('card-1-lbl').textContent = 'Parcelas';
      $('card-1-val').textContent = qtdFinal + ' parcelas';
      $('card-1-sub').textContent = vez2 + 'ª solicitação · ' + meses2 + ' meses';

      $('card-2-lbl').textContent = 'Mínimo exigido';
      $('card-2-val').textContent = qObj2.min + ' meses';
      $('card-2-sub').textContent = vez2 === 1 ? 'Nos últimos 18 meses' : (vez2 === 2 ? 'Nos últimos 12 meses' : 'Meses anteriores');

      $('det-1-lbl').textContent = 'Motivo do desligamento';
      $('det-1-val').textContent = motivoMsg;

      $('det-2-lbl').textContent = 'Intervalo entre pedidos';
      $('det-2-val').textContent = 'Carência de 16 meses entre uma solicitação e outra';

      $('det-3-lbl').textContent = 'Prazo para requerer';
      $('det-3-val').textContent = '7 a 120 dias corridos após a demissão';

      $('det-4-lbl').textContent = 'Faixa de valores';
      $('det-4-val').textContent = 'Entre R$ 1.518,00 (piso) e R$ 2.424,11 (teto)';

      $('res-note').textContent = 'A concessão definitiva depende da conferência no sistema do Ministério do Trabalho (CTPS Digital), ausência de renda própria suficiente e não recebimento de benefício previdenciário contínuo (exceto pensão por morte ou auxílio-acidente).';

      if (window.SeguroVisual) {
        window.SeguroVisual.render($('fig'), { qtd: qtdFinal, parcela: temDireito ? PISO : 0 });
      }
    }
  }

  function init() {
    var seg = $('modo-seg');
    if (seg) {
      seg.addEventListener('change', function () { setModo(seg.value); });
      seg.addEventListener('input', function () { setModo(seg.value); });
    }

    var ids = ['s-1', 's-2', 's-3', 's-vez', 's-meses', 'd-vez', 'd-meses', 'd-motivo'];
    ids.forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.addEventListener('input', calcular);
      el.addEventListener('change', calcular);
    });

    document.querySelectorAll('.quick-btn[data-meses]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var el = $('s-meses');
        if (el) {
          el.value = btn.getAttribute('data-meses');
          calcular();
        }
      });
    });

    calcular();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
