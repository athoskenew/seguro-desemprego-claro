(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function brl(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function renderSeguro(svg, data) {
    if (!svg || !data) return;
    var W = 520, H = 152;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);

    var parts = [];
    var qtd = Math.max(0, Math.min(5, data.qtd || 0));
    var parcela = data.parcela || 0;

    parts.push('<text x="16" y="20" font-size="13" font-weight="600" fill="currentColor" opacity="0.78">Parcelas previstas (' + qtd + ' de até 5) · Escala piso a teto</text>');

    // 5 parcel slots
    var gap = 8;
    var slotW = Math.floor((W - 32 - gap * 4) / 5);
    for (var i = 0; i < 5; i++) {
      var sx = 16 + i * (slotW + gap);
      var active = i < qtd;
      parts.push('<rect x="' + sx + '" y="32" width="' + slotW + '" height="44" rx="8" fill="' + (active ? '#0284C7' : 'currentColor') + '" opacity="' + (active ? '0.92' : '0.10') + '"/>');
      parts.push('<text x="' + (sx + slotW / 2).toFixed(1) + '" y="51" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + (active ? '#FFFFFF' : 'currentColor') + '" opacity="' + (active ? '1' : '0.55') + '">' + (i + 1) + 'ª parc.</text>');
      parts.push('<text x="' + (sx + slotW / 2).toFixed(1) + '" y="67" text-anchor="middle" font-size="10.5" fill="' + (active ? '#FFFFFF' : 'currentColor') + '" opacity="' + (active ? '0.92' : '0.45') + '">' + (active && parcela > 0 ? esc(brl(parcela)) : '—') + '</text>');
    }

    // Scale bar: Piso 1518 -> Teto 2424.11
    var bx = 16, by = 104, bw = W - 32;
    parts.push('<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="14" rx="7" fill="currentColor" opacity="0.10"/>');
    var frac = parcela > 0 ? Math.max(0, Math.min(1, (parcela - 1518) / (2424.11 - 1518))) : 0;
    var fw = Math.max(12, Math.round(bw * frac));
    if (qtd > 0 && parcela > 0) {
      parts.push('<rect x="' + bx + '" y="' + by + '" width="' + fw + '" height="14" rx="7" fill="#0369A1"/>');
      parts.push('<circle cx="' + (bx + fw) + '" cy="' + (by + 7) + '" r="6" fill="#FFFFFF" stroke="#0284C7" stroke-width="3"/>');
    }
    parts.push('<text x="' + bx + '" y="138" font-size="11.5" fill="currentColor" opacity="0.72">Piso: R$ 1.518,00</text>');
    parts.push('<text x="' + (bx + bw) + '" y="138" text-anchor="end" font-size="11.5" fill="currentColor" opacity="0.72">Teto: R$ 2.424,11</text>');

    svg.innerHTML = parts.join('');
  }

  window.SeguroVisual = { render: renderSeguro };
})();
