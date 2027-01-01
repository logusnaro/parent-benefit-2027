/* 2027 육아휴직 급여 계산기
   순수 바닐라 JS, 서버 없음. 고용보험법 시행령 제95조, 제95조의3(2026.9.18 시행) 기준. */
(function () {
  'use strict';

  var form = document.getElementById('leave-form');
  var out = document.getElementById('leave-result');
  if (!form || !out) return;

  var wageInput = document.getElementById('lv-wage');
  var monthsSel = document.getElementById('lv-months');
  var spouseBox = document.getElementById('lv-spouse-box');
  var spouseWageInput = document.getElementById('lv-spouse-wage');
  var spouseMonthsSel = document.getElementById('lv-spouse-months');

  var MAX_MONTHS = 18;
  var FLOOR = 70; // 만원

  // 1~18개월 일반 육아휴직 월 상한 (만원). 7개월부터 160.
  var GENERAL_CAPS = [250, 250, 250, 200, 200, 200, 160, 160, 160, 160, 160, 160, 160, 160, 160, 160, 160, 160];
  // 부모함께육아휴직제(6+6) 첫 6개월 월 상한 (부모 각각, 만원)
  var TOGETHER_CAPS = [250, 250, 300, 350, 400, 450];
  // 한부모 근로자 첫 3개월 상한 300, 4~6개월 200, 7개월부터 160
  var SINGLE_CAPS = [300, 300, 300, 200, 200, 200, 160, 160, 160, 160, 160, 160, 160, 160, 160, 160, 160, 160];

  function round1(v) {
    return Math.round(v * 10) / 10;
  }

  function fmt(man) {
    var v = round1(man);
    var parts = String(v).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.') + '만원';
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function clamp(v, lo, hi) {
    if (isNaN(v)) return lo;
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
  }

  function mode() {
    var el = form.querySelector('input[name="lv-mode"]:checked');
    return el ? el.value : 'general';
  }

  function capOf(m, md, shared) {
    if (md === 'together' && m <= shared && m <= 6) return TOGETHER_CAPS[m - 1];
    if (md === 'single') return SINGLE_CAPS[m - 1];
    return GENERAL_CAPS[m - 1];
  }

  function capLabel(m, md, shared) {
    if (md === 'together' && m <= shared && m <= 6) return '부모함께 ' + TOGETHER_CAPS[m - 1] + '만원';
    if (md === 'single') return '한부모 ' + SINGLE_CAPS[m - 1] + '만원';
    return '일반 ' + GENERAL_CAPS[m - 1] + '만원';
  }

  function monthAmount(wage, m, md, shared) {
    var rate = m <= 6 ? 1 : 0.8;
    var cap = capOf(m, md, shared);
    var amt = Math.min(wage * rate, cap);
    if (amt < FLOOR) amt = FLOOR;
    return round1(amt);
  }

  function calcSchedule(wage, months, md, shared) {
    var rows = [];
    var total = 0;
    var s13 = 0, s46 = 0, s712 = 0, s1318 = 0;
    for (var m = 1; m <= months; m++) {
      var amt = monthAmount(wage, m, md, shared);
      total = round1(total + amt);
      if (m <= 3) s13 = round1(s13 + amt);
      else if (m <= 6) s46 = round1(s46 + amt);
      else if (m <= 12) s712 = round1(s712 + amt);
      else s1318 = round1(s1318 + amt);
      rows.push({
        m: m,
        rate: m <= 6 ? 100 : 80,
        capText: capLabel(m, md, shared),
        special: md === 'together' && m <= shared && m <= 6,
        amount: amt,
        cumulative: total
      });
    }
    return { rows: rows, total: total, s13: s13, s46: s46, s712: s712, s1318: s1318 };
  }

  function sumRows(sched) {
    var html = '';
    for (var i = 0; i < sched.rows.length; i++) {
      var r = sched.rows[i];
      html += '<tr' + (r.special ? ' class="hl-row"' : '') + '>' +
        '<td>' + r.m + '개월</td>' +
        '<td>' + r.rate + '%</td>' +
        '<td>' + r.capText + '</td>' +
        '<td class="num">' + fmt(r.amount) + '</td>' +
        '<td class="num">' + fmt(r.cumulative) + '</td>' +
        '</tr>';
    }
    return html;
  }

  function render() {
    var wage = clamp(parseFloat(wageInput.value), 0, 10000);
    var months = clamp(parseInt(monthsSel.value, 10), 1, MAX_MONTHS);
    var md = mode();

    if (md === 'together') {
      spouseBox.hidden = false;
      spouseBox.style.display = '';
    } else {
      spouseBox.hidden = true;
      spouseBox.style.display = 'none';
    }

    var spouseWage = clamp(parseFloat(spouseWageInput.value), 0, 10000);
    var spouseMonths = clamp(parseInt(spouseMonthsSel.value, 10), 1, MAX_MONTHS);

    var shared = md === 'together' ? Math.min(months, spouseMonths, 6) : 0;

    var mine = calcSchedule(wage, months, md, shared);
    var generalSame = calcSchedule(wage, months, 'general', 0);

    var badgeText = '일반 육아휴직';
    if (md === 'together') badgeText = '부모함께육아휴직제(6+6)';
    if (md === 'single') badgeText = '한부모 근로자';

    var titleText = '육아휴직 ' + months + '개월 예상 급여';
    if (md === 'together') titleText += ' (공통 사용 ' + shared + '개월 반영)';

    var subParts = [];
    subParts.push('1~3개월 <b>' + fmt(mine.s13) + '</b>');
    subParts.push('4~6개월 <b>' + fmt(mine.s46) + '</b>');
    subParts.push('7~12개월 <b>' + fmt(mine.s712) + '</b>');
    if (months > 12) subParts.push('13~' + months + '개월 <b>' + fmt(mine.s1318) + '</b>');

    var extraNote = '';
    if (md === 'together') {
      var diff = round1(mine.total - generalSame.total);
      extraNote = '<p class="small" style="margin:0 0 14px">같은 조건에서 6+6을 적용하지 않은 일반 기준은 <b>' + fmt(generalSame.total) +
        '</b>입니다. 6+6으로 늘어나는 금액은 <b>' + (diff > 0 ? '+' + fmt(diff) : fmt(0)) + '</b>입니다.</p>';
    }
    if (md === 'single') {
      extraNote = '<p class="small" style="margin:0 0 14px">한부모 근로자는 1~3개월 상한이 월 300만원, 4~6개월 200만원, 7개월부터 160만원입니다. 한부모기본법상 한부모에 해당하는 근로자가 대상입니다.</p>';
    }
    if (md === 'general') {
      extraNote = '<p class="small" style="margin:0 0 14px">일반 육아휴직은 1~3개월 통상임금 100%(월 상한 250만원), 4~6개월 100%(200만원), 7개월부터 통상임금 80%(160만원)이고 하한은 월 70만원입니다.</p>';
    }

    var spouseHtml = '';
    if (md === 'together') {
      var spouse = calcSchedule(spouseWage, spouseMonths, 'together', shared);
      spouseHtml =
        '<div class="result-card" style="margin-top:18px">' +
          '<h4>배우자 예상 급여와 부부 합계</h4>' +
          '<p class="small" style="margin:0 0 10px">배우자 통상임금 <b>' + fmt(spouseWage) + '</b>, 사용 개월 <b>' + spouseMonths + '개월</b>, 두 사람의 공통 사용 기간 <b>' + shared + '개월</b> 기준입니다.</p>' +
          '<div class="table-wrap"><table class="break-table">' +
            '<thead><tr><th>구분</th><th>계산</th><th style="text-align:right">금액</th></tr></thead>' +
            '<tbody>' +
              '<tr><td>배우자 합계</td><td>' + spouseMonths + '개월, 1~6개월 상향 상한 반영</td><td class="num">' + fmt(spouse.total) + '</td></tr>' +
              '<tr><td>내 급여 합계</td><td>' + months + '개월, 1~6개월 상향 상한 반영</td><td class="num">' + fmt(mine.total) + '</td></tr>' +
              '<tr class="sub"><td>부부 합계</td><td>두 사람 합계 (각자 통상임금 기준)</td><td class="num">' + fmt(round1(mine.total + spouse.total)) + '</td></tr>' +
            '</tbody>' +
          '</table></div>' +
          '<p class="small" style="margin:8px 0 0">6+6 상한은 부모가 각각 사용한 기간 중 공통으로 사용한 기간(최대 6개월)에만 적용됩니다. 한 사람이 4개월, 다른 사람이 9개월 쓰면 두 사람 모두 4개월까지 상향 상한이 적용되고, 5개월째부터는 일반 기준으로 계산합니다.</p>' +
        '</div>';
    }

    var html = '' +
      '<div class="result-top">' +
        '<h3 class="regime-title">' + esc(titleText) + '</h3>' +
        '<span class="badge info">' + badgeText + '</span>' +
        '<span class="badge gray">월 통상임금 ' + fmt(wage) + '</span>' +
        '<span class="badge gray">기준일 2026.12.30</span>' +
      '</div>' +
      '<p class="small" style="margin:0 0 12px">육아휴직 시작일을 기준으로 한 월 통상임금으로 계산했습니다. 1개월 미만 휴직은 그달 휴직 일수에 비례해 계산합니다.</p>' +
      extraNote +
      '<div class="total-card">' +
        '<p class="tc-label">' + months + '개월 동안 받는 육아휴직 급여 예상 합계</p>' +
        '<p class="tc-value">' + fmt(mine.total) + '</p>' +
        '<p class="tc-sub">' + subParts.join(' | ') + '</p>' +
      '</div>' +
      '<div class="result-card">' +
        '<h4>월별 예상 급여 (상한과 하한 적용)</h4>' +
        '<div class="table-wrap"><table class="break-table br-month">' +
          '<thead><tr><th>개월</th><th>지급률</th><th>적용 상한</th><th style="text-align:right">월 예상 급여</th><th style="text-align:right">누적</th></tr></thead>' +
          '<tbody>' + sumRows(mine) + '</tbody>' +
        '</table></div>' +
        '<p class="small" style="margin:8px 0 0">통상임금이 상한보다 낮으면 통상임금(7개월부터 80%)이 적용되고, 그 금액이 70만원보다 적으면 월 70만원이 지급됩니다. 급여는 휴직 중 매월 신청해 받으며 사후지급금은 폐지되었습니다.</p>' +
      '</div>' +
      spouseHtml +
      '<div class="result-card" style="margin-top:18px">' +
        '<h4>받으려면 확인할 요건</h4>' +
        '<ul class="checklist">' +
          '<li><span><b>고용보험 피보험 단위기간 180일 이상</b>: 이전 직장 기간도 합산됩니다.</span></li>' +
          '<li><span><b>만 8세 이하 또는 초등학교 2학년 이하 자녀</b>: 육아휴직 개시일 기준으로 판단합니다.</span></li>' +
          '<li><span><b>30일 이상 육아휴직</b>: 단기 육아휴직은 30일 미만이어도 지급됩니다.</span></li>' +
          '<li><span><b>신청 기한</b>: 육아휴직 시작일 이후 1개월부터 종료일 이후 12개월 이내에 매월 신청합니다.</span></li>' +
          (md === 'together' ? '<li><span><b>6+6 요건</b>: 같은 자녀에 대해 부모 모두 육아휴직을 사용하고, 부모의 휴직 개시 시점에 자녀가 생후 18개월 이내여야 합니다. 동시 사용뿐 아니라 순차, 분할 사용도 됩니다.</span></li>' : '') +
          (md === 'single' ? '<li><span><b>한부모 요건</b>: 「한부모가족지원법」 제4조 제1호의 모 또는 부에 해당해야 합니다.</span></li>' : '') +
          '<li><span><b>기간 연장</b>: 같은 자녀에 대해 부모가 각각 3개월 이상 육아휴직을 쓰면 부모 각각 1년 6개월까지 사용할 수 있습니다.</span></li>' +
        '</ul>' +
      '</div>' +
      '<div class="result-card" style="margin-top:18px">' +
        '<h4>공식 확인처</h4>' +
        '<div class="official-links">' +
          '<a href="https://www.work24.go.kr/cm/c/f/1100/selecSimulate12.do?systClId=SC00000251&amp;systId=SI00000402" target="_blank" rel="noopener">고용24 육아휴직급여 모의계산</a>' +
          '<a href="https://www.work24.go.kr" target="_blank" rel="noopener">고용24</a>' +
          '<a href="https://www.moel.go.kr" target="_blank" rel="noopener">고용노동부</a>' +
          '<a href="https://www.law.go.kr" target="_blank" rel="noopener">국가법령정보센터</a>' +
        '</div>' +
        '<p class="small" style="margin:8px 0 0">고용노동부 고객상담센터 1350</p>' +
      '</div>' +
      '<p class="fine-print"><strong>계산 기준과 한계</strong>: 이 계산기는 2026년 12월 30일까지 확인한 고용보험법 시행령 제95조, 제95조의3(2026.9.18 시행)과 고용24 안내를 바탕으로 한 참고용 추정입니다. 2026년 12월 30일 기준 2027년 육아휴직 급여 상한을 바꾼다는 공식 발표는 확인되지 않아 현행 기준을 그대로 적용했습니다. 통상임금은 회사의 임금 규정에 따라 정기상여금 등이 포함될 수 있으므로 회사 인사팀에서 확인하세요. 1개월 미만 휴직, 분할 사용, 한부모와 6+6의 중복 적용 등 복잡한 경우 실제 금액이 달라질 수 있습니다. 최종 금액은 고용24 모의계산과 관할 고용센터(1350)에서 확인하세요.</p>';

    out.innerHTML = html;
  }

  form.addEventListener('change', render);
  form.addEventListener('input', render);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    render();
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  render();
})();
