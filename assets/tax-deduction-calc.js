/* 2027 연말정산 출산, 보육 세액공제 계산기
   순수 바닐라 JS, 서버 없음. 소득세법 제59조의2, 시행령 제118조의5, 국세청 연말정산 안내 기준. */
(function () {
  'use strict';

  var form = document.getElementById('tax-form');
  var out = document.getElementById('tax-result');
  if (!form || !out) return;

  var childrenSel = document.getElementById('tx-children');
  var eligibleSel = document.getElementById('tx-eligible');
  var ppInput = document.getElementById('tx-postpartum');
  var salaryInput = document.getElementById('tx-salary');
  var medicalInput = document.getElementById('tx-medical');

  var PP_LIMIT = 200; // 산후조리원 출산 1회당 의료비 공제 한도 (만원)
  var MEDICAL_RATE = 0.15; // 의료비 세액공제율
  var THRESHOLD_RATE = 0.03; // 총급여 3% 문턱
  var BASIC_DEDUCTION_PER_CHILD = 150; // 자녀 기본공제 1명당 연 150만원 (소득공제, 참고)

  function round1(v) {
    return Math.round(v * 10) / 10;
  }

  function fmt(man) {
    var v = round1(man);
    var parts = String(v).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.') + '만원';
  }

  function fmtPlain(man) {
    var v = round1(man);
    var parts = String(v).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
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

  function birthYear() {
    var el = form.querySelector('input[name="birth-year"]:checked');
    return el ? el.value : '2026';
  }

  function birthCreditFor(order) {
    if (order <= 1) return 30;
    if (order === 2) return 50;
    return 70;
  }

  function childCreditFor(count) {
    if (count <= 0) return 0;
    if (count === 1) return 25;
    if (count === 2) return 55;
    return 55 + (count - 2) * 40;
  }

  function renderEligibleOptions() {
    var children = parseInt(childrenSel.value, 10) || 1;
    var cur = parseInt(eligibleSel.value, 10);
    if (isNaN(cur)) cur = 0;
    var maxEligible = Math.max(0, children - 1);
    eligibleSel.innerHTML = '';
    for (var n = 0; n <= maxEligible; n++) {
      var opt = document.createElement('option');
      opt.value = String(n);
      if (n === 0) opt.textContent = '0명 (자녀세액공제 없음)';
      else opt.textContent = n + '명';
      eligibleSel.appendChild(opt);
    }
    eligibleSel.value = String(Math.min(cur, maxEligible));
  }

  function render() {
    var year = birthYear();
    var children = parseInt(childrenSel.value, 10) || 1;
    var eligible = parseInt(eligibleSel.value, 10) || 0;
    var pp = clamp(parseFloat(ppInput.value), 0, 3000);
    var salary = clamp(parseFloat(salaryInput.value), 0, 50000);
    var otherMedical = clamp(parseFloat(medicalInput.value), 0, 10000);

    var is2026 = year === '2026';
    var creditYear = is2026 ? '2026' : '2027';
    var settlement = is2026 ? '2027년 1~2월' : '2028년 1~2월';

    var birthCredit = is2026 ? birthCreditFor(children) : 0;
    var childCredit = childCreditFor(eligible);
    var basicDeduction = children * BASIC_DEDUCTION_PER_CHILD;

    var ppBase = Math.min(pp, PP_LIMIT);
    var totalMedical = ppBase + otherMedical;
    var threshold = round1(salary * THRESHOLD_RATE);
    var excess = Math.max(0, round1(totalMedical - threshold));
    var medicalCredit = round1(excess * MEDICAL_RATE);
    var ppOnlyExcess = Math.max(0, round1(ppBase - threshold));
    var ppOnlyCredit = round1(ppOnlyExcess * MEDICAL_RATE);

    var total = round1(birthCredit + childCredit + medicalCredit);
    var localEffect = round1(total * 0.1);

    var orderLabel = children === 1 ? '첫째' : children === 2 ? '둘째' : '셋째 이상';

    var birthCalc, birthText;
    if (is2026) {
      birthCalc = '2026년 출생 ' + orderLabel + ' (출산, 입양 세액공제)';
      birthText = fmt(birthCredit);
    } else {
      birthCalc = '2027년 출생 ' + orderLabel + ': 출산, 입양 세액공제 폐지 (0원)';
      birthText = '0만원';
    }

    var childCalc;
    if (eligible === 0) childCalc = '대상 자녀 없음';
    else if (eligible === 1) childCalc = '1명 x 연 25만원';
    else if (eligible === 2) childCalc = '2명 x 연 55만원';
    else childCalc = '55만원 + 초과 ' + (eligible - 2) + '명 x 40만원';

    var medicalCalc;
    if (totalMedical <= 0) {
      medicalCalc = '산후조리원 비용과 의료비가 입력되지 않았습니다';
    } else {
      medicalCalc = '산후조리원 ' + fmtPlain(pp) + '만원 중 ' + fmtPlain(ppBase) + '만원 반영' +
        (otherMedical > 0 ? ' + 기타 의료비 ' + fmtPlain(otherMedical) + '만원' : '') +
        ' = ' + fmtPlain(totalMedical) + '만원' +
        '<span class="detail">총급여의 3% 문턱 ' + fmtPlain(threshold) + '만원 차감 → 공제 대상 ' + fmtPlain(excess) + '만원 x 15%</span>';
    }

    var notes = [];
    if (!is2026) {
      notes.push('<div class="callout amber" style="margin:10px 0 0"><strong>2027년 출생아부터 출산, 입양 세액공제는 폐지(0원)입니다.</strong> 대신 2027년 1월 1일 이후 출생아에게는 아이맞이지원금(기본지역 첫째 1,000만원, 둘째 1,200만원, 셋째 이상 1,500만원)이 지급될 예정입니다. 2027년 7월 1일 시행 예정이며 아동수당법 개정안이 2026년 12월 30일 기준 국회 본회의 계류 중이어서 확정 전까지는 정부안 기준입니다.</div>');
    } else {
      notes.push('<div class="callout mint" style="margin:10px 0 0"><strong>2026년 12월 31일까지 출생아만 출산, 입양 세액공제를 받습니다.</strong> 기준은 출생신고일이 아니라 아이가 태어난 날입니다. 2026년 12월 31일생은 50만원(둘째 기준)을 받지만 2027년 1월 1일생은 0원입니다.</div>');
    }
    if (pp > PP_LIMIT) {
      notes.push('<p class="small" style="margin:8px 0 0">산후조리원 비용은 출산 1회당 200만원이 한도라서 입력한 ' + fmtPlain(pp) + '만원 중 200만원만 의료비 세액공제에 반영했습니다. 쌍둥이 출산도 출산 1회당 200만원 한도입니다.</p>');
    }
    if (totalMedical > 0 && excess === 0) {
      notes.push('<p class="small" style="margin:8px 0 0">의료비 합계가 총급여의 3% 문턱(' + fmtPlain(threshold) + '만원)을 넘지 않아 의료비 세액공제는 0원입니다. 6세 이하 자녀 의료비 등 다른 의료비를 함께 입력하면 달라질 수 있습니다.</p>');
    }
    if (otherMedical === 0 && totalMedical > 0) {
      notes.push('<p class="small" style="margin:8px 0 0">산후조리원 비용만 반영한 결과입니다. 산후조리원 비용만으로는 총급여의 3% 문턱을 넘는 부분에 15%를 적용해 최대 ' + fmt(ppOnlyCredit) + '(200만원 한도 기준 최대 30만원)입니다.</p>');
    }

    var html = '' +
      '<div class="result-top">' +
        '<h3 class="regime-title">' + creditYear + '년 귀속 연말정산 예상 세액공제 (' + settlement + ' 정산)</h3>' +
        '<span class="badge ' + (is2026 ? 'ok' : 'pending') + '">' + (is2026 ? '2026년 출생: 출산, 입양 세액공제 적용' : '2027년 출생: 출산, 입양 세액공제 폐지') + '</span>' +
        '<span class="badge gray">자녀 ' + children + '명 (이번 출산 포함)</span>' +
      '</div>' +
      '<div class="total-card">' +
        '<p class="tc-label">예상 세액공제 합계</p>' +
        '<p class="tc-value">' + fmt(total) + '</p>' +
        '<p class="tc-sub">지방소득세 포함 환급 효과 약 <b>' + fmt(localEffect) + '</b> | 자녀 기본공제(소득공제) <b>' + fmt(basicDeduction) + '</b> 별도</p>' +
      '</div>' +
      '<div class="result-card">' +
        '<h4>항목별 세액공제 내역</h4>' +
        '<div class="table-wrap"><table class="break-table">' +
          '<thead><tr><th>항목</th><th>계산</th><th style="text-align:right">세액공제</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>출산, 입양 세액공제</td><td>' + birthCalc + '</td><td class="num">' + birthText + '</td></tr>' +
            '<tr><td>자녀세액공제</td><td>' + childCalc + '<span class="detail">' + creditYear + '년 귀속 ' + (is2026 ? '9세 이상' : '10세 이상') + ' (2017년생 특례 제외: 2016년 이하 출생)</span></td><td class="num">' + fmt(childCredit) + '</td></tr>' +
            '<tr><td>의료비 세액공제 (산후조리원)</td><td>' + medicalCalc + '</td><td class="num">' + fmt(medicalCredit) + '</td></tr>' +
            '<tr class="sub"><td>합계</td><td>세액공제 합계, 지방소득세 별도</td><td class="num">' + fmt(total) + '</td></tr>' +
          '</tbody>' +
        '</table></div>' +
        notes.join('') +
      '</div>' +
      '<div class="result-card" style="margin-top:18px">' +
        '<h4>함께 챙기면 좋은 공제와 주의사항</h4>' +
        '<ul class="checklist">' +
          '<li><span><b>자녀 기본공제</b>: 기본공제 대상 자녀 1명당 연 150만원을 종합소득금액에서 공제합니다(세액공제 아님). 자녀 ' + children + '명이면 <b>' + fmt(basicDeduction) + '</b>입니다.</span></li>' +
          '<li><span><b>공제 받을 사람</b>: 자녀 기본공제와 출산, 입양 세액공제는 자녀를 기본공제 대상자로 올린 부부 중 한 명만 받습니다. 맞벌이는 총급여와 결정세액을 비교해 유리한 쪽으로 정하세요.</span></li>' +
          '<li><span><b>세액공제 한도</b>: 세액공제는 내야 할 결정세액을 넘을 수 없습니다. 낼 세금보다 공제액이 크면 남는 금액은 환급되지 않습니다.</span></li>' +
          '<li><span><b>의료비 문턱과 한도</b>: 총급여의 3%를 넘는 의료비에 15%를 적용합니다. 6세 이하 자녀, 본인, 65세 이상, 장애인, 건강보험 산정특례자의 의료비는 한도가 없고, 그 밖의 부양가족 의료비는 연 700만원 한도입니다.</span></li>' +
          '<li><span><b>증빙</b>: 산후조리원 결제 내역(카드, 현금영수증), 의료비 영수증을 챙기고 국세청 홈택스 간소화 자료와 함께 확인하세요.</span></li>' +
        '</ul>' +
      '</div>' +
      '<div class="result-card" style="margin-top:18px">' +
        '<h4>공식 확인처</h4>' +
        '<div class="official-links">' +
          '<a href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=239095&amp;mi=2304" target="_blank" rel="noopener">국세청 연말정산 종합 안내</a>' +
          '<a href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?cntntsId=7874&amp;mi=2304" target="_blank" rel="noopener">국세청 의료비 세액공제 안내</a>' +
          '<a href="https://hometax.go.kr" target="_blank" rel="noopener">국세청 홈택스</a>' +
          '<a href="https://www.law.go.kr" target="_blank" rel="noopener">국가법령정보센터</a>' +
        '</div>' +
        '<p class="small" style="margin:8px 0 0">국세청 상담센터 126</p>' +
      '</div>' +
      '<p class="fine-print"><strong>계산 기준과 한계</strong>: 이 계산기는 2026년 12월 30일까지 확인한 국세청 연말정산 안내, 소득세법 제59조의2(법률 제22151호, 2026.12.22 공포), 소득세법 시행령 제118조의5를 바탕으로 한 참고용 추정입니다. 자녀세액공제 대상 자녀 수는 2026년 귀속 9세 이상(2017년생 특례 제외) 기준이며, 2027년 귀속은 10세 이상으로 오르지만 2017년생은 13세부터 적용하는 특례로 대상 자녀가 같습니다. 의료비 3% 문턱은 한도 있는 일반 의료비에서 차감하는 등 실제 계산 순서가 정해져 있어 단순 계산과 차이가 날 수 있습니다. 부양가족 한도 700만원, 미숙아, 선천성이상아 20%, 난임시술비 30% 등 세부 규정은 반영하지 않았습니다. 최종 금액은 홈택스 연말정산 미리보기와 회사 인사팀에서 확인하세요.</p>';

    out.innerHTML = html;
  }

  childrenSel.addEventListener('change', function () {
    renderEligibleOptions();
    render();
  });
  form.addEventListener('change', render);
  form.addEventListener('input', render);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    render();
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  renderEligibleOptions();
  render();
})();
