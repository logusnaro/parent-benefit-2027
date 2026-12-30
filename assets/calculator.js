/* 2027 우리집 예상 지원금 계산기
   순수 바닐라 JS, 서버 없음. 2026-12-30 기준 공식 발표 자료로 작성. */
(function () {
  'use strict';

  var form = document.getElementById('calc-form');
  var out = document.getElementById('calc-result');
  if (!form || !out) return;

  var childrenSel = document.getElementById('f-children');
  var twinsChk = document.getElementById('f-twins');
  var yearSel = document.getElementById('f-year');
  var monthSel = document.getElementById('f-month');

  var ORDER_LABEL = ['', '첫째', '둘째', '셋째 이상'];

  // 만원 단위
  var GENERAL_CAPS = [250, 250, 250, 200, 200, 200, 160, 160, 160, 160, 160, 160];
  var TOGETHER_CAPS = [250, 250, 300, 350, 400, 450, 160, 160, 160, 160, 160, 160];
  var LEAVE_MIN_MONTH = 70;

  function sum(arr) {
    return arr.reduce(function (s, x) { return s + x; }, 0);
  }

  function fmt(man) {
    var v = Math.round(man * 10) / 10;
    var parts = String(v).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.') + '만원';
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function radioVal(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }

  function renderChildrenOptions() {
    var isTwins = twinsChk.checked;
    var cur = parseInt(childrenSel.value || '1', 10);
    var opts = isTwins
      ? [
          [2, '2명 (쌍둥이가 첫째, 둘째)'],
          [3, '3명 (기존 1명 + 쌍둥이)'],
          [4, '4명 이상 (기존 2명 이상 + 쌍둥이)']
        ]
      : [
          [1, '1명'],
          [2, '2명'],
          [3, '3명 이상']
        ];
    childrenSel.innerHTML = '';
    opts.forEach(function (o) {
      var el = document.createElement('option');
      el.value = String(o[0]);
      el.textContent = o[1];
      childrenSel.appendChild(el);
    });
    var ok = opts.some(function (o) { return o[0] === cur; });
    childrenSel.value = String(ok ? cur : opts[0][0]);
  }

  function birthOrders(n, isTwins) {
    if (!isTwins) return [Math.min(n, 3)];
    return [Math.max(1, Math.min(n - 1, 3)), Math.min(n, 3)];
  }

  function leaveInfo(kind) {
    var generalMax = sum(GENERAL_CAPS); // 2310
    var togetherMax = sum(TOGETHER_CAPS); // 2960
    var minYear = LEAVE_MIN_MONTH * 12; // 840
    if (kind === 'none') {
      return '<div class="leave-box">육아휴직 예정 없음을 선택했습니다. 육아휴직을 고려한다면 <b>아빠만, 엄마만, 부부 모두</b>를 선택해 예상 범위를 확인할 수 있습니다.</div>';
    }
    if (kind === 'dad' || kind === 'mom') {
      return '' +
        '<div class="leave-box">' +
          '<span class="lv-big">1년 기준 ' + fmt(minYear) + ' ~ ' + fmt(generalMax) + ' (1인)</span>' +
          '<div>일반 육아휴직 급여는 1~3개월 통상임금 100%(상한 월 250만원), 4~6개월 통상임금 100%(상한 월 200만원), 7~12개월 통상임금 80%(상한 월 160만원)입니다. 하한은 월 70만원입니다.</div>' +
          '<div class="cap-pills"><span>1~3개월 상한 250만원</span><span>4~6개월 상한 200만원</span><span>7~12개월 상한 160만원</span><span>하한 월 70만원</span></div>' +
          '<ul>' +
            '<li>요건: 고용보험 피보험 단위기간 180일 이상, 만 8세 이하 또는 초등학교 2학년 이하 자녀, 30일 이상 육아휴직</li>' +
            '<li>통상임금이 상한액보다 낮으면 통상임금의 100%(7개월 이후 80%)가 적용됩니다. 실제 금액은 고용24 모의계산이나 고용센터(1350)에서 확인하세요.</li>' +
          '</ul>' +
        '</div>';
    }
    // both
    return '' +
      '<div class="leave-box">' +
        '<span class="lv-big">부부 합계 ' + fmt(minYear * 2) + ' ~ ' + fmt(togetherMax * 2) + ' (각 1년 기준)</span>' +
        '<div>부모함께육아휴직제(구 6+6 부모육아휴직제)를 적용하면 부모 각자의 첫 6개월 상한이 1개월 250만원, 2개월 250만원, 3개월 300만원, 4개월 350만원, 5개월 400만원, 6개월 450만원으로 높아집니다. 7~12개월은 상한 월 160만원입니다.</div>' +
        '<div class="cap-pills"><span>1인 최대 2,960만원</span><span>1인 최소 840만원</span><span>부부 최대 5,920만원</span></div>' +
        '<ul>' +
          '<li>요건: 같은 자녀, 자녀 생후 18개월 이내에 부모 모두 육아휴직 사용(동시 사용도, 순차 사용도 가능)</li>' +
          '<li>부모가 각각 3개월 이상 육아휴직을 사용하면 육아휴직 기간이 1년 6개월로 늘어납니다.</li>' +
          '<li>두 번째 육아휴직자가 급여를 신청할 때 첫 번째 육아휴직자의 급여도 함께 신청해야 차액이 지급됩니다.</li>' +
        '</ul>' +
      '</div>';
  }

  function checklistItems(n, twins, isNew) {
    var items = [];
    items.push('<b>출산가구 전기요금 할인</b>: 자녀 수와 관계없이 출생 후 3년 미만 자녀가 있으면 주택용 전기요금 30%(월 최대 16,000원)가 할인됩니다. 한전ON, 고객센터 123, 행정복지센터에서 신청합니다.');
    items.push('<b>신생아 특별공급</b>: 2세 미만 자녀(태아 포함)가 있으면 국민주택 15%, 민영주택(85제곱미터 이하) 10% 범위에서 특별공급 대상이 됩니다. 청약홈, LH청약플러스 공고를 확인하세요.');
    items.push('<b>산후조리원 의료비 세액공제</b>: 산후조리원 비용은 출산 1회당 200만원 한도로 의료비 세액공제(15%) 대상입니다.');
    if (isNew) {
      items.push('<b>출산, 입양 세액공제</b>: 2027년 1월 1일 이후 출생아는 출산, 입양 세액공제가 폐지되어 적용되지 않습니다. 대신 아이맞이지원금이 지급됩니다.');
    } else {
      items.push('<b>출산, 입양 세액공제</b>: 2026년 출생아는 2027년 초 연말정산에서 첫째 30만원, 둘째 50만원, 셋째 이상 70만원을 세액공제 받을 수 있습니다.');
    }
    if (twins) {
      items.push('<b>쌍둥이 임신, 출산 진료비</b>: 국민행복카드 임신, 출산 진료비 지원이 태아당 100만원(2태아 200만원: 기본 140만원 + 추가 60만원)입니다. 추가 지급은 국민건강보험공단 지사에 신청합니다.');
      items.push('<b>쌍둥이 출산전후휴가 120일</b>: 한 번에 둘 이상 출산하면 출산전후휴가가 120일(출산 후 60일 이상 배정)로 늘어납니다.');
    }
    if (n >= 2) {
      items.push('<b>자동차 취득세 50% 경감 (2자녀 이상)</b>: 18세 미만 자녀 2명 이상, 가구당 1대, 6인 이하 승용차는 최대 70만원 경감. 2027년 12월 31일까지 취득, 등록분. 차량 등록 시 시군구청에 신청합니다.');
      items.push('<b>다자녀 특별공급 청약 (2자녀 이상)</b>: 미성년 자녀 2명 이상(태아, 입양 포함) 무주택세대구성원. 건설량의 10%(최대 15%) 범위, 공공 85제곱미터 이하 주택은 전년도 도시근로자 가구당 월평균 소득 120% 이하(맞벌이 200%, LH 기준)입니다.');
    }
    if (n >= 3) {
      items.push('<b>전기요금 다자녀 할인 (3자녀 이상)</b>: 주민등록표상 자녀, 손자녀 3명 이상 가구는 주택용 전기요금 30%(월 최대 16,000원) 할인. 한전ON 또는 123에서 신청합니다.');
      items.push('<b>도시가스 요금 경감 (3자녀 이상)</b>: 취사난방용은 동절기(12~3월) 월 18,000원, 그 밖의 달(4~11월) 월 2,470원, 취사용은 월 420원. 주소지 도시가스사, 정부24, 복지로, 행정복지센터에서 신청합니다.');
      items.push('<b>지역난방 요금 지원 (3자녀 이상)</b>: 한국지역난방공사 공급지역은 월 4,000원(연 1회 신청 계좌로 정산 지급). 한국지역난방공사 홈페이지, 고객센터 1688-2488에서 신청합니다.');
      items.push('<b>자동차 취득세 면제 (3자녀 이상)</b>: 6인 이하 승용차는 최대 140만원 한도 면제, 7~10인승 승용차, 15인승 이하 승합차, 1톤 이하 화물차 등은 취득세 면제(취득세 200만원 초과 시 85% 감면). 2027년 12월 31일까지 취득, 등록분.');
      items.push('<b>다자녀 국가장학금 (3자녀 이상)</b>: 2027년 1학기부터 학자금 지원구간 가~라 구간. 첫째, 둘째는 연 135만~610만원, 셋째 이상은 가~다 구간 등록금 전액(라 구간 200만원). 한국장학재단에 신청합니다.');
      items.push('<b>다자녀 특별공급 가점</b>: 미성년 자녀 3명 35점, 4명 이상 40점(총 100점 만점).');
    }
    if (n === 1) {
      items.push('<b>알아두기</b>: 자녀가 2명 이상이 되면 자동차 취득세 50% 경감과 다자녀 특별공급 청약 자격이 생기고, 3명 이상이면 전기, 도시가스, 지역난방, 취득세 면제, 다자녀 국가장학금까지 추가됩니다.');
    }
    return items;
  }

  function render() {
    var n = parseInt(childrenSel.value, 10);
    var twins = twinsChk.checked;
    if (twins && n < 2) n = 2;
    var year = parseInt(yearSel.value, 10);
    var month = parseInt(monthSel.value, 10);
    var region = radioVal('region'); // base | pref
    var care = radioVal('care'); // home | daycare
    var leave = radioVal('leave'); // none | dad | mom | both

    var isNew = year >= 2027;
    var orders = birthOrders(n, twins);
    var kids = orders.length;
    var pref = region === 'pref';
    var regionName = pref ? '우대지역' : '기본지역';

    var rows = [];
    var total24 = 0;
    var total012 = 0;
    var meetTotal = 0;

    if (isNew) {
      var meetBase = [0, 1000, 1200, 1500];
      var monthly = pref ? 30 : 20;
      var cashPart = pref ? 15 : 10;
      var voucherPart = pref ? 15 : 10;
      var homeBonus = care === 'home' ? 30 : 0;
      var meetPer = orders.map(function (o) { return meetBase[o] + (pref ? 500 : 0); });
      var meetSum = sum(meetPer);
      var quarterly = meetSum / 4;
      var first24 = (monthly + homeBonus) * 24 * kids;
      var later = monthly * 132 * kids;
      total24 = meetSum + first24;
      total012 = meetSum + first24 + later;
      meetTotal = meetSum;

      var meetDetail;
      if (twins) {
        meetDetail = '쌍둥이 2명: ' + orders.map(function (o, i) {
          return ORDER_LABEL[o] + ' ' + fmt(meetPer[i]);
        }).join(' + ') + ' (분기별 합계 ' + fmt(quarterly) + ' x 4회, 1년간 현금)';
      } else {
        meetDetail = ORDER_LABEL[orders[0]] + ' ' + fmt(meetPer[0]) + ' (분기별 ' + fmt(quarterly) + ' x 4회, 1년간 현금 지급)';
      }
      rows.push({
        k: '아이맞이지원금',
        d: meetDetail,
        v: fmt(meetSum)
      });

      var per24Desc = (monthly + homeBonus) + '만원' + (homeBonus ? ' (아동기본수당 ' + monthly + ' + 가정보육가산금 ' + homeBonus + ')' : '');
      rows.push({
        k: '아동기본수당 (0~1세)',
        d: '월 ' + per24Desc + ' x 24개월' + (kids > 1 ? ' x ' + kids + '명' : '') +
           '<span class="detail">' + regionName + ': 월 ' + monthly + '만원 = 현금 ' + cashPart + '만원 + 지역사랑상품권 ' + voucherPart + '만원' +
           (homeBonus ? '. 가정보육가산금 30만원은 전액 현금' : '. 어린이집 이용 아동은 가정보육가산금 없음') + '</span>',
        v: fmt(first24)
      });
      rows.push({
        k: '아동기본수당 (2~12세)',
        d: '월 ' + monthly + '만원 x 132개월' + (kids > 1 ? ' x ' + kids + '명' : '') + ' (13세 생일 전 달까지)',
        v: fmt(later)
      });
      rows.push({
        k: '소계 (0~12세 누적)',
        d: '아이맞이지원금 + 아동기본수당(가정보육가산금 포함)',
        v: fmt(total012),
        sub: true
      });
    } else {
      var firstMeetPer = orders.map(function (o) { return o === 1 ? 200 : 300; });
      var firstMeetSum = sum(firstMeetPer);
      var parentPer = care === 'home' ? 1800 : 1818;
      var parentSum = parentPer * kids;
      var allow24 = 10 * 24 * kids;
      var allowLater = 10 * 132 * kids;
      total24 = firstMeetSum + parentSum + allow24;
      total012 = firstMeetSum + parentSum + allow24 + allowLater;
      meetTotal = firstMeetSum;

      var fmDetail;
      if (twins) {
        fmDetail = '쌍둥이 2명: ' + orders.map(function (o, i) {
          return ORDER_LABEL[o] + ' ' + fmt(firstMeetPer[i]);
        }).join(' + ') + ' (국민행복카드 바우처, 출생일부터 2년 내 사용)';
      } else {
        fmDetail = ORDER_LABEL[orders[0]] + ' ' + fmt(firstMeetPer[0]) + ' (국민행복카드 바우처, 출생일부터 2년 내 사용)';
      }
      rows.push({ k: '첫만남이용권', d: fmDetail, v: fmt(firstMeetSum) });

      var pbDetail;
      if (care === 'home') {
        pbDetail = '만 0세 월 100만원 x 12개월 + 만 1세 월 50만원 x 12개월 (가정양육 현금)' + (kids > 1 ? ' x ' + kids + '명' : '');
      } else {
        pbDetail = '만 0세 보육료 58.4만원 + 현금 41.6만원(월), 만 1세 보육료 51.5만원(월), 현금 차액 없음' + (kids > 1 ? ' x ' + kids + '명' : '');
      }
      rows.push({ k: '부모급여', d: pbDetail, v: fmt(parentSum) });
      rows.push({ k: '아동수당 (0~1세)', d: '월 10만원 x 24개월' + (kids > 1 ? ' x ' + kids + '명' : '') + '<span class="detail">비수도권, 인구감소지역은 월 최대 2만원(상품권 지급 시 1만원) 추가</span>', v: fmt(allow24) });
      rows.push({ k: '아동수당 (2~12세)', d: '월 10만원 x 132개월' + (kids > 1 ? ' x ' + kids + '명' : '') + ' (13세 생일 전 달까지)', v: fmt(allowLater) });
      rows.push({ k: '소계 (0~12세 누적)', d: '첫만남이용권 + 부모급여 + 아동수당', v: fmt(total012), sub: true });
    }

    // 육아휴직 (별도)
    var leaveRangeText = '육아휴직 미선택';
    if (leave === 'dad' || leave === 'mom') leaveRangeText = fmt(840) + ' ~ ' + fmt(2310) + ' (1인, 1년)';
    if (leave === 'both') leaveRangeText = fmt(1680) + ' ~ ' + fmt(5920) + ' (부부 합계)';

    // 결과 상단 문구
    var regimeTitle, badgeCls, badgeText, regimeNote;
    if (isNew) {
      regimeTitle = '2027년 1월 1일 이후 출생아: 아이맞이지원금 + 아동기본수당';
      badgeCls = 'pending';
      badgeText = '예산 확정, 법안 국회 계류 (2026.12.30 기준)';
      if (month <= 6) {
        regimeNote = '2027년 ' + month + '월 출생아입니다. 2027년 1~6월 출생아는 출생 월부터 기존 아동수당, 부모급여, 첫만남이용권을 먼저 받고, 2027년 7월 이후 개편 급여에서 기존 지급액을 뺀 차액을 일괄 정산받습니다. 아래 금액은 정산 후 최종 지원 기준입니다.';
      } else {
        regimeNote = '2027년 ' + month + '월 출생아입니다. 아동기본수당과 아이맞이지원금은 2027년 7월 1일 시행 예정이며, 2027년 1월 1일 이후 출생아부터 적용됩니다. 7월 이후 출생아는 출생 월부터 개편 급여를 받습니다.';
      }
    } else {
      regimeTitle = '2026년 출생아: 첫만남이용권 + 부모급여 + 아동수당 (현행)';
      badgeCls = 'ok';
      badgeText = '현행 제도 시행 중';
      regimeNote = '2026년 ' + month + '월 출생아입니다. 2026년 12월 31일까지 출생아는 종전 제도가 적용됩니다. 2027년에도 아동수당은 월 10만원이 지급되고, 지급 연령만 2027년 10세 미만으로 확대됩니다. 기존 아동수당을 월 20만원으로 올리는 법안은 2026년 12월 29일 발의됐을 뿐 확정되지 않았습니다.';
    }

    var tableRows = rows.map(function (r) {
      return '<tr' + (r.sub ? ' class="sub"' : '') + '><td>' + r.k + '</td><td>' + r.d + '</td><td class="num">' + r.v + '</td></tr>';
    }).join('');

    var items = checklistItems(n, twins, isNew);
    var checklistHtml = items.map(function (t) { return '<li><span>' + t + '</span></li>'; }).join('');

    var surplus = '';
    if (twins) {
      surplus += '<span class="badge info">쌍둥이(다태아) 2명 기준</span>';
    }
    surplus += '<span class="badge gray">' + regionName + (isNew ? '' : ' (2027년 개편 시 적용)') + '</span>';
    if (isNew) {
      surplus += '<span class="badge gray">' + (care === 'home' ? '가정양육' : '어린이집 이용') + '</span>';
    }

    var html = '' +
      '<div class="result-top">' +
        '<h3 class="regime-title">' + esc(regimeTitle) + '</h3>' +
        '<span class="badge ' + badgeCls + '">' + badgeText + '</span>' +
        surplus +
      '</div>' +
      '<p class="small" style="margin:0 0 14px">' + esc(regimeNote) + '</p>' +
      '<div class="total-card">' +
        '<p class="tc-label">출생 후 24개월까지 받는 지원 합계</p>' +
        '<p class="tc-value">' + fmt(total24) + '</p>' +
        '<p class="tc-sub">0~12세까지 누적 <b>' + fmt(total012) + '</b> | 육아휴직 급여(별도) <b>' + leaveRangeText + '</b></p>' +
      '</div>' +
      '<div class="result-grid">' +
        '<div class="result-card">' +
          '<h4>지원 항목별 내역</h4>' +
          '<table class="break-table">' +
            '<thead><tr><th>항목</th><th>계산 내용</th><th style="text-align:right">금액</th></tr></thead>' +
            '<tbody>' + tableRows + '</tbody>' +
          '</table>' +
        '</div>' +
        '<div class="result-card">' +
          '<h4>육아휴직 급여 예상 범위</h4>' +
          leaveInfo(leave) +
        '</div>' +
      '</div>' +
      '<div class="result-card" style="margin-top:18px">' +
        '<h4>다자녀(2자녀, 3자녀) 주요 감면 체크리스트</h4>' +
        '<ul class="checklist">' + checklistHtml + '</ul>' +
      '</div>' +
      '<div class="result-card" style="margin-top:18px">' +
        '<h4>공식 신청처</h4>' +
        '<div class="official-links">' +
          '<a href="https://www.bokjiro.go.kr" target="_blank" rel="noopener">복지로</a>' +
          '<a href="https://www.gov.kr" target="_blank" rel="noopener">정부24</a>' +
          '<a href="https://www.work24.go.kr" target="_blank" rel="noopener">고용24</a>' +
          '<a href="https://www.nts.go.kr" target="_blank" rel="noopener">국세청</a>' +
          '<a href="https://online.kepco.co.kr" target="_blank" rel="noopener">한전ON</a>' +
          '<a href="https://www.kogas.or.kr" target="_blank" rel="noopener">한국가스공사</a>' +
          '<a href="https://www.applyhome.co.kr" target="_blank" rel="noopener">청약홈</a>' +
          '<a href="https://apply.lh.or.kr" target="_blank" rel="noopener">LH청약플러스</a>' +
          '<a href="https://www.kosaf.go.kr" target="_blank" rel="noopener">한국장학재단</a>' +
          '<a href="https://www.nhis.or.kr" target="_blank" rel="noopener">국민건강보험공단</a>' +
        '</div>' +
      '</div>' +
      '<p class="fine-print"><strong>계산 기준과 한계</strong>: 이 계산기는 2026년 12월 30일까지 확인한 정부 공식 발표와 법령을 바탕으로 한 참고용 추정입니다. 2027년 아이맞이지원금과 아동기본수당은 2027년 예산이 국회에서 확정됐지만(2026년 12월 2일), 지급 근거인 아동수당법 개정안이 2026년 12월 30일 기준 국회 본회의 계류 중이어서 금액, 대상, 시행일이 법령과 시행령에 따라 달라질 수 있습니다. 우대지역 대상 지역도 아직 확정되지 않았습니다. 지자체별 추가 지원금(지역 출산장려금, 다자녀 카드 등)은 포함하지 않았습니다. 바우처, 지역사랑상품권 등 비현금 지급분은 금액에 포함해 계산했습니다. 최종 수급 자격과 금액은 복지로, 정부24, 주민센터, 고용센터(1350)에서 확인하세요.</p>';

    out.innerHTML = html;
  }

  twinsChk.addEventListener('change', function () {
    renderChildrenOptions();
    render();
  });
  form.addEventListener('change', render);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    render();
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  renderChildrenOptions();
  render();
})();
