'use strict';

const india = 'All India';
const aggregate = 'All States & UTs';
let data;
let states = [];
const datasets = {
  summary: {
    file: 'data.js',
    label: 'fiscal data',
    read: () => window.FISCAL_DATA,
    valid: value => Array.isArray(value?.[india]) && Array.isArray(value?.[aggregate]),
    state: 'idle'
  },
  details: {
    file: 'details.js',
    label: 'receipts, borrowing and interest data',
    read: () => window.FISCAL_DETAILS,
    valid: value => Boolean(value?.records?.[india] && value?.holdings),
    state: 'idle'
  }
};
const $ = id => document.getElementById(id);
const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 });
const compact = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const percent = value => number.format(value) + '%';
const available = Number.isFinite;
const fy = y => y + '–' + String(y + 1).slice(-2);
const status = y => y === 2025 ? 'Budget estimate' : y === 2024 ? 'Revised estimate' : 'Actuals';
const pick = (region, y) => data[region].find(row => row.y === y) || { y };
const money = value => {
  if (!available(value)) return '—';
  const amount = Math.abs(value);
  return (value < 0 ? '−' : '') + '₹' +
    (amount >= 100000 ? compact.format(amount / 100000) + 'L cr' : number.format(amount) + ' cr');
};
const exactMoney = value => available(value) ? (value < 0 ? '−' : '') + '₹' + number.format(Math.abs(value)) + ' crore' : '—';

const iconPaths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  bars: '<path d="M4 19h16M7 15v-4m5 4V6m5 9V9"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 9v11"/>',
  book: '<path d="M12 6c-3-2-7-2-9-1v14c2-1 6-1 9 1 3-2 7-2 9-1V5c-2-1-6-1-9 1zm0 0v14"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4"/>',
  share: '<path d="M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2"/>',
  wallet: '<path d="M21 9h-5a3 3 0 0 0 0 6h5M4 5h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a2 2 0 0 1 2-2Z"/><path d="M16 12h.01"/>',
  spend: '<path d="M4 18h16M5 14l5-6 4 3 5-6m-4 0h4v4"/>',
  deficit: '<path d="M4 7l6 6 4-4 6 7m-5 0h5v-5"/>',
  debt: '<path d="M3 9h18l-9-6-9 6zm0 11h18M6 12v5m6-5v5m6-5v5"/>'
};
const icon = key => '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + iconPaths[key] + '</svg>';
document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });

const metrics = {
  r: ['Revenue receipts', '#008479', 'wallet', '#def5ee'],
  e: ['Expenditure', '#6a51e9', 'spend', '#eee9ff'],
  f: ['Fiscal deficit', '#a65324', 'deficit', '#fff0de'],
  d: ['Outstanding debt', '#377cb0', 'debt', '#e6f2ff'],
  g: ['Debt as % of GSDP'],
  i: ['Interest payments']
};
const modes = { flows: ['r', 'e'], debt: ['d'], deficit: ['f'] };
const routes = {
  overview: ['Overview', 'Fiscal overview', 'Explore how governments earn, spend, and borrow.'],
  compare: ['Compare states', 'Compare states', 'Rank states and union territories by a fiscal indicator.'],
  details: ['Receipts & interest', 'Receipts, borrowing & interest', 'Follow where government money comes from and what it pays interest on.'],
  data: ['Data explorer', 'Data explorer', 'Browse and export the underlying fiscal figures.'],
  sources: ['Sources & notes', 'Sources & notes', 'Check the published tables and how the figures are defined.']
};

const helpText = {
  r: 'Money the government receives during the year from taxes, grants and other regular income. Borrowed money is tracked separately.',
  e: 'What the government spends during the year on services, salaries, interest and longer-term investments such as roads.',
  f: 'The gap between spending and the receipts available to pay for it, before borrowing. This is how much financing the government needs for the year.',
  estimate: 'India’s financial year runs from April to March. Actuals are recorded figures. A budget estimate is the original plan. A revised estimate is an updated projection.',
  surplus: 'Receipts available before borrowing exceeded spending for the year. The number is the size of that gap.',
  d: 'What the government still owes at the end of March. The percentage compares that balance with the size of the economy.',
  'trend-flows': 'Compare regular income with spending across financial years. The gap between the two lines can differ from the fiscal deficit because other receipts also help cover spending.',
  'trend-debt': 'Track how much the government still owed at the end of each financial year. Each point is an end-March balance.',
  'trend-deficit': 'See how much financing the government needed each year. A value below zero means the government recorded a surplus.',
  spending: 'See what the spending total is made of. Revenue spending covers running costs such as salaries and interest. Capital spending includes long-term investments.',
  rankings: 'Sort states and union territories by the selected measure for the same year. Debt as a share of GSDP compares debt with the size of each state’s economy.',
  table: 'Read the figures behind the charts by financial year. A dash means a figure is unavailable. Check the Status column to see whether a figure comes from accounts or estimates.',
  receipts: 'See which taxes, transfers, grants and other income make up the government’s regular revenue. For states, the share of Union taxes is money passed on by the Centre.',
  capital: 'Money received without taking on new debt, such as repayments of loans the government previously made or proceeds from asset sales.',
  gross: 'How much the government borrowed during the year before subtracting repayments on existing loans or bonds.',
  financing: 'See how the government covered its funding gap during the year. A negative amount shows that a source reduced the funds available, for example through net repayment.',
  liabilities: 'See what was still owed at the end of March, broken down by type of debt or lender where the RBI identifies one.',
  interest: 'See the cost of borrowing during the year, grouped by the type of loan or bond. The Centre and the National Small Savings Fund appear separately where reported.',
  'combined-interest': 'Total interest for the Centre and states combined. This RBI table provides one total for all debt categories.',
  holdings: 'See how much of this type of government security each investor group held at year-end. These percentages describe ownership. Interest payments are reported separately.',
  sources: 'Open the original RBI tables to check a figure or see how it was reported.',
  coverage: 'Check which years and governments are covered. Follow the other portals for audited accounts, monthly figures and newer budgets.',
  'source-detail': 'Find the RBI tables behind the detailed revenue, borrowing and interest charts.',
  disclaimer: 'See where the public data comes from and how to verify it before relying on a figure.',
  methodology: 'Check how the tracker defines each measure, which governments it includes, and which figures are estimates.'
};

function helpButton(key, label) {
  return '<button type="button" class="help-trigger" data-help="' + key + '" aria-label="About ' + label +
    '" aria-expanded="false" aria-controls="section-help">?</button>';
}

document.querySelectorAll('[data-help-for]').forEach(node => {
  const label = node.dataset.helpLabel || node.previousElementSibling.textContent;
  node.innerHTML = helpButton(node.dataset.helpFor, label);
});

const helpPopup = $('section-help');
let helpAnchor;
let helpPinned = false;
let helpCloseTimer;

function positionHelp() {
  if (!helpAnchor) return;
  const anchor = helpAnchor.getBoundingClientRect();
  if (anchor.bottom < 0 || anchor.top > window.innerHeight) {
    closeHelp();
    return;
  }
  const margin = 12;
  const gap = 6;
  const height = helpPopup.offsetHeight;
  const top = anchor.bottom + gap + height <= window.innerHeight - margin ?
    anchor.bottom + gap : Math.max(margin, anchor.top - gap - height);
  const left = Math.max(margin, Math.min(anchor.left, window.innerWidth - helpPopup.offsetWidth - margin));
  helpPopup.style.top = top + 'px';
  helpPopup.style.left = left + 'px';
}

function cancelHelpClose() {
  clearTimeout(helpCloseTimer);
}

function closeHelp() {
  cancelHelpClose();
  if (!helpAnchor) return;
  helpAnchor.setAttribute('aria-expanded', 'false');
  helpAnchor.removeAttribute('aria-describedby');
  helpAnchor = null;
  helpPinned = false;
  helpPopup.hidden = true;
}

function openHelp(anchor, pin = false) {
  const key = anchor.dataset.help;
  const message = helpText[key === 'trends' ? 'trend-' + selection.trend : key];
  if (!message) return;
  if (anchor !== helpAnchor) closeHelp();
  cancelHelpClose();
  helpAnchor = anchor;
  helpPinned = pin;
  helpPopup.textContent = message;
  helpPopup.hidden = false;
  anchor.setAttribute('aria-expanded', 'true');
  anchor.setAttribute('aria-describedby', helpPopup.id);
  positionHelp();
}

document.addEventListener('click', event => {
  const anchor = event.target.closest('.help-trigger');
  if (anchor) {
    if (anchor === helpAnchor && helpPinned) closeHelp();
    else openHelp(anchor, true);
  } else if (!helpPopup.contains(event.target) &&
    !(helpAnchor?.dataset.help === 'trends' && event.target.closest('[data-trend]'))) {
    closeHelp();
  }
});

document.addEventListener('pointerover', event => {
  if (event.pointerType !== 'mouse' || helpPinned) return;
  if (helpPopup.contains(event.target)) cancelHelpClose();
  else {
    const anchor = event.target.closest('.help-trigger');
    if (anchor) openHelp(anchor);
  }
});

document.addEventListener('pointerout', event => {
  if (event.pointerType !== 'mouse' || !helpAnchor || helpPinned) return;
  if (helpAnchor.contains(event.target) || helpPopup.contains(event.target)) {
    cancelHelpClose();
    helpCloseTimer = setTimeout(closeHelp, 180);
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && helpAnchor) closeHelp();
});
window.addEventListener('resize', positionHelp);
window.addEventListener('scroll', positionHelp, true);

const shared = new URLSearchParams(location.search);
const sharedYear = Number(shared.get('year'));
const selection = {
  route: 'overview',
  region: shared.get('region') || india,
  year: sharedYear >= 2007 && sharedYear <= 2025 && Number.isInteger(sharedYear) ? sharedYear : 2024,
  trend: Object.hasOwn(modes, shared.get('trend')) ? shared.get('trend') : 'flows',
  metric: ['g', 'd', 'r', 'e', 'f', 'i'].includes(shared.get('metric')) ? shared.get('metric') : 'g'
};
const regionSelect = $('region');
const yearSelect = $('year');
const trendButtons = [...document.querySelectorAll('[data-trend]')];
const chart = $('chart');
const canvas = $('plot');
const ctx = canvas.getContext('2d');
const tooltip = $('tooltip');
let plotState;

function setOptions(select, choices, current) {
  select.replaceChildren(...choices.map(([value, text]) => new Option(text, value)));
  select.value = current;
}

function pendingDataset() {
  if (selection.route === 'sources') return null;
  if (datasets.summary.state !== 'ready') return datasets.summary;
  if (selection.route === 'details' && datasets.details.state !== 'ready') return datasets.details;
  return null;
}

function loadDataset(dataset) {
  dataset.state = 'loading';
  const script = document.createElement('script');
  script.src = dataset.retry && location.protocol !== 'file:' ?
    dataset.file + '?retry=' + Date.now() : dataset.file;
  const timer = setTimeout(() => finish(), 15000);
  function finish(value) {
    clearTimeout(timer);
    script.onload = null;
    script.onerror = null;
    script.remove();
    const neededByCurrentView = pendingDataset() === dataset;
    if (dataset.valid(value)) {
      dataset.value = value;
      dataset.state = 'ready';
      if (dataset === datasets.summary) {
        data = value;
        states = Object.keys(data).filter(name => name !== india && name !== aggregate).sort();
        if (!Object.hasOwn(data, selection.region)) selection.region = india;
        setOptions(regionSelect, [india, aggregate, ...states].map(name => [name, name]), selection.region);
      }
    } else {
      dataset.state = 'error';
    }
    if (neededByCurrentView) render();
  }
  script.onload = () => finish(dataset.read());
  script.onerror = () => finish();
  document.head.append(script);
}

function showDataFeedback(dataset) {
  const panel = $('data-feedback');
  panel.hidden = !dataset;
  if (!dataset) return;
  if (dataset.state === 'idle') loadDataset(dataset);
  const failed = dataset.state === 'error';
  panel.classList.toggle('data-error', failed);
  $('data-message').textContent = failed ?
    'Couldn’t load ' + dataset.label + '. Check your connection and retry.' : 'Loading ' + dataset.label + '…';
  $('data-retry').hidden = !failed;
}

function yearsForView() {
  if (selection.route === 'compare') {
    return [...new Set(states.flatMap(name => data[name].filter(row => available(row[selection.metric])).map(row => row.y)))];
  }
  if (selection.route === 'details') {
    return Object.keys(datasets.details.value.records[selection.region] || {}).map(Number);
  }
  if (selection.route === 'overview') {
    return data[selection.region].filter(row => modes[selection.trend].some(key => available(row[key]))).map(row => row.y);
  }
  return data[selection.region].filter(row => available(row.r) || available(row.d)).map(row => row.y);
}

function render() {
  closeHelp();
  const { route, region } = selection;
  const [crumb, title, subtitle] = routes[route];
  $('crumb').textContent = crumb;
  $('title').textContent = title;
  $('subtitle').textContent = subtitle;
  document.querySelectorAll('[data-route]').forEach(link => {
    if (link.dataset.route === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  const dataset = pendingDataset();
  document.querySelectorAll('.view').forEach(view => { view.hidden = Boolean(dataset) || view.id !== route; });
  $('filters').hidden = route === 'sources' || Boolean(dataset);
  $('download').hidden = route === 'sources';
  $('download').disabled = Boolean(dataset);
  $('share').disabled = Boolean(dataset);
  showDataFeedback(dataset);
  $('metric').value = selection.metric;
  $('region-field').hidden = route === 'compare';
  if (route === 'sources' || dataset) return;
  const years = yearsForView().sort((a, b) => b - a);
  if (!years.includes(selection.year)) {
    selection.year = years.find(y => y < selection.year) ?? years.at(-1);
  }
  setOptions(yearSelect, years.map(y => [y, 'FY ' + fy(y)]), selection.year);
  regionSelect.value = region;
  if (route === 'overview') renderOverview();
  if (route === 'compare') renderRankings();
  if (route === 'data') renderTable();
  if (route === 'details') renderFiscalDetails();
}

function renderOverview() {
  const { region, year, trend } = selection;
  const row = pick(region, year);
  const previous = pick(region, year - 1);
  $('hero-label').textContent = region === india ? 'General government' : region === aggregate ? 'RBI states & UTs aggregate' :
    ['Delhi', 'Jammu and Kashmir', 'Puducherry'].includes(region) ? 'Union territory finances' : 'State finances';
  $('hero-title').textContent = region === india ? 'India’s public finances' : region;
  $('hero-sub').textContent = region === india ? 'Consolidated finances of the Union, states and covered union territories.' :
    region === aggregate ? 'Combined finances of 28 states and three union territories.' :
    'Revenue, spending and outstanding liabilities for ' + region + '.';
  $('hero-badge').textContent = 'FY ' + fy(year) + ' · ' + status(year);
  $('cards').innerHTML = ['r', 'e', 'f', 'd'].map(key => {
    const [label, color, glyph, background] = metrics[key];
    let caption = 'Data unavailable for this year';
    if (available(row[key])) {
      if (key === 'd' && available(row.g)) {
        caption = percent(row.g) + ' of ' + (states.includes(region) ? 'GSDP' : 'GDP');
      } else if (key === 'f' && available(row.fp)) {
        caption = percent(row.fp) + ' of GDP';
      } else if (available(previous[key]) && previous[key] > 0) {
        const change = (row[key] - previous[key]) / previous[key] * 100;
        caption = (change < 0 ? '−' : change > 0 ? '+' : '') + percent(Math.abs(change)) + ' vs. FY ' + fy(year - 1);
      } else {
        caption = key === 'd' ? 'At end-March' : status(year);
      }
    }
    const cardLabel = key === 'f' && row.f < 0 ? 'Fiscal surplus' : label;
    const cardValue = key === 'f' && row.f < 0 ? -row.f : row[key];
    return '<article class="card"><span class="card-icon" style="--tone:' + color + ';--tone-bg:' + background +
      '">' + icon(glyph) + '</span><div class="help-heading"><h3>' + cardLabel + '</h3>' +
      helpButton(row.f < 0 && key === 'f' ? 'surplus' : key, cardLabel) + '</div><strong class="value" title="' + exactMoney(cardValue) + '">' +
      money(cardValue) + '</strong><small>' + caption + '</small></article>';
  }).join('');
  trendButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.trend === trend)));
  const series = modes[trend].map(key => ({ label: metrics[key][0], color: metrics[key][1], key }));
  $('trend-note').textContent = region + ' · ' + (trend === 'debt' ? 'End-March liabilities' : 'Annual figures');
  $('trend-legend').innerHTML = series.map(item => '<span>' + swatch(item.color) + item.label + '</span>').join('');
  const points = data[region].filter(point => series.some(item => available(point[item.key])));
  canvas.setAttribute('aria-label', series.map(item => item.label).join(' and ') + ' for ' + region + ', fiscal years ' +
    fy(points[0].y) + ' through ' + fy(points.at(-1).y) + '. Exact figures are in the data explorer.');
  plotState = { points, series };
  hideTooltip();
  drawChart();
  renderSpending(row);
}

const swatch = color => '<i class="swatch" style="--color:' + color + '" aria-hidden="true"></i>';

function renderSpending(row) {
  $('spending-note').textContent = 'FY ' + fy(row.y) + ' · ' + status(row.y);
  if (!available(row.e) || !available(row.ce) || row.e <= 0) {
    $('spending').innerHTML = '<p class="empty">Spending detail is unavailable for this year.</p>';
    return;
  }
  const items = [
    ['Revenue expenditure', row.re, '#6f52ed'],
    [selection.region === india ? 'Capital disbursements' : 'Capital outlay', row.ce, '#1ba89a']
  ];
  if (available(row.l)) items.push(['Net lending', row.l, '#d19055']);
  const hasNegative = items.some(([, value]) => value < 0);
  let start = 0;
  const slices = items.map(([, value, color]) => {
    const end = Math.min(100, start + value / row.e * 100);
    const slice = color + ' ' + start + '% ' + end + '%';
    start = end;
    return slice;
  });
  const ring = hasNegative ? '#efedf8' : 'conic-gradient(' + slices.concat('#efedf8 ' + start + '% 100%').join(',') + ')';
  $('spending').innerHTML = '<div class="donut" style="background:' + ring + '"><div><strong>' + money(row.e) +
    '</strong><small>Total expenditure</small></div></div>' + (hasNegative ? '<p class="chart-note">Net lending was negative this year.</p>' : '') +
    '<dl class="spend-list">' + items.map(([label, value, color]) =>
      '<div class="spend-row"><dt>' + swatch(color) + label + '</dt><dd title="' + exactMoney(value) + '">' +
      money(value) + '</dd></div>').join('') + '</dl>';
}

function niceStep(span) {
  const rough = (span || 1) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  return ([1, 2, 2.5, 5, 10].find(factor => factor * magnitude >= rough) ?? 10) * magnitude;
}

function drawChart() {
  if (!ctx || !plotState || $('overview').hidden) return;
  const { points, series } = plotState;
  const { width, height } = chart.getBoundingClientRect();
  if (!width || !height) return;
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  const values = points.flatMap(row => series.map(item => row[item.key])).filter(available);
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const step = niceStep(max - min);
  const low = Math.floor(min / step) * step;
  const high = Math.max(step, Math.ceil(max / step) * step);
  const divisor = Math.max(Math.abs(low), high) >= 100000 ? 100000 : 1;
  const left = 44, right = width - 20, top = 26, bottom = height - 31;
  const x = index => points.length === 1 ? (left + right) / 2 : left + index * (right - left) / (points.length - 1);
  const y = value => bottom - (value - low) / (high - low) * (bottom - top);
  plotState.x = x;
  ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillStyle = '#626a81';
  ctx.textAlign = 'left';
  ctx.fillText(divisor === 1 ? '₹ crore' : '₹ lakh crore', 0, 13);
  ctx.textAlign = 'right';
  for (let n = 0; n <= Math.round((high - low) / step); n++) {
    const tick = low + n * step;
    ctx.strokeStyle = tick === 0 ? '#d5d7e6' : '#ececf4';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left, y(tick));
    ctx.lineTo(right, y(tick));
    ctx.stroke();
    ctx.fillText(compact.format(tick / divisor), left - 7, y(tick) + 4);
  }
  const labelInterval = Math.max(1, Math.ceil((points.length - 1) / Math.max(1, Math.floor((right - left) / 63))));
  ctx.textAlign = 'center';
  points.forEach((point, index) => {
    if (index === points.length - 1 || (index % labelInterval === 0 && index <= points.length - 1 - labelInterval)) {
      ctx.fillText(String(point.y).slice(2) + '–' + fy(point.y).slice(-2), x(index), bottom + 19);
    }
  });
  const focus = plotState.activeIndex ?? points.findIndex(point => point.y === selection.year);
  if (focus >= 0) {
    ctx.strokeStyle = '#d6c9fc';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x(focus), top);
    ctx.lineTo(x(focus), bottom);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  series.forEach(item => {
    points.forEach((point, index) => {
      const value = point[item.key];
      const before = points[index - 1]?.[item.key];
      if (!available(value)) return;
      ctx.strokeStyle = item.color;
      if (available(before)) {
        ctx.lineWidth = 2.6;
        ctx.setLineDash(point.y >= 2024 ? [6, 4] : []);
        ctx.beginPath();
        ctx.moveTo(x(index - 1), y(before));
        ctx.lineTo(x(index), y(value));
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
    points.forEach((point, index) => {
      const value = point[item.key];
      if (!available(value)) return;
      ctx.strokeStyle = item.color;
      ctx.fillStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x(index), y(value), index === focus ? 5 : 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  });
  if (plotState.activeIndex !== undefined && !tooltip.hidden) {
    tooltip.style.top = '19px';
    tooltip.style.left = Math.max(0, Math.min(width - tooltip.offsetWidth, x(plotState.activeIndex) + 10)) + 'px';
  }
}

function hideTooltip() {
  tooltip.hidden = true;
  if (plotState) plotState.activeIndex = undefined;
}

function showChartTooltip(index) {
  const { points, series } = plotState;
  const point = points[index];
  plotState.activeIndex = index;
  plotState.inspectedYear = point.y;
  tooltip.innerHTML = '<strong>FY ' + fy(point.y) + ' · ' + status(point.y) + '</strong>' +
    series.map(item => '<div>' + item.label + ' · ' + exactMoney(point[item.key]) + '</div>').join('');
  tooltip.hidden = false;
  drawChart();
}

function switchTrend(trend) {
  if (trend === selection.trend) return;
  const inspectedYear = plotState?.inspectedYear;
  const trendHelp = helpPinned && helpAnchor?.dataset.help === 'trends' ? helpAnchor : null;
  selection.trend = trend;
  render();

  if (trendHelp) openHelp(trendHelp, true);
  if (inspectedYear === undefined) return;

  const points = plotState.points;
  const found = points.findIndex(point => point.y === inspectedYear);
  if (found >= 0) showChartTooltip(found);
}

function inspectChartPointer(event) {
  if (!plotState?.x) return;
  const { points, x } = plotState;
  const mouse = event.clientX - canvas.getBoundingClientRect().left;
  const index = points.reduce((best, _, i) => Math.abs(x(i) - mouse) < Math.abs(x(best) - mouse) ? i : best, 0);
  if (plotState.activeIndex !== index) showChartTooltip(index);
}

canvas.addEventListener('pointermove', inspectChartPointer);
canvas.addEventListener('pointerdown', inspectChartPointer);
canvas.addEventListener('pointerleave', () => {
  hideTooltip();
  drawChart();
});
if (typeof ResizeObserver === 'function') {
  new ResizeObserver(() => drawChart()).observe(chart);
} else {
  window.addEventListener('resize', () => drawChart());
}

function rankedRows() {
  return states.map(region => ({ region, ...pick(region, selection.year) }))
    .filter(row => available(row[selection.metric]))
    .sort((a, b) => b[selection.metric] - a[selection.metric] || a.region.localeCompare(b.region));
}

function renderRankings() {
  const { metric, year } = selection;
  const rows = rankedRows();
  const min = Math.min(0, ...rows.map(row => row[metric]));
  const max = Math.max(0, ...rows.map(row => row[metric]));
  const span = max - min || 1;
  const zero = -min / span * 100;
  $('compare-note').textContent = 'FY ' + fy(year) + ' · ' + status(year) + ' · ' + rows.length + ' governments';
  $('rankings').innerHTML = rows.map((row, index) => {
    const value = row[metric];
    const width = Math.abs(value) / span * 100;
    const left = value >= 0 ? zero : zero - width;
    return '<div class="rank-row"><span class="rank-no">' + (index + 1) + '</span><button type="button" data-region="' + row.region +
      '">' + row.region + '</button><div class="rank-track" aria-hidden="true"><span class="rank-fill ' +
      (value < 0 ? 'negative' : '') + '" style="--left:' + left + '%;--width:' + width + '%"></span></div><span class="rank-value" title="' +
      (metric === 'g' ? percent(value) : exactMoney(value)) + '">' + (metric === 'g' ? percent(value) : money(value)) + '</span></div>';
  }).join('');
  if (!rows.length) $('rankings').innerHTML = '<p class="empty">No figures are available for this year.</p>';
}

const tableFields = [
  ['r', 'Revenue receipts'], ['e', 'Expenditure'], ['f', 'Fiscal deficit'], ['d', 'Outstanding debt'],
  ['g', 'Debt ratio (%)'], ['re', 'Revenue expenditure'], ['ce', 'Capital outlay / disbursements'],
  ['l', 'Lending'], ['i', 'Interest payments'], ['t', 'Gross transfers from Centre'], ['tax', 'Tax receipts']
];

function tableRows() {
  return data[selection.region].filter(row => available(row.r) || available(row.d)).slice().reverse();
}

function fieldsFor(rows) {
  return tableFields.filter(([key]) => rows.some(row => available(row[key])));
}

function renderTable() {
  const rows = tableRows();
  const fields = fieldsFor(rows);
  $('table-title').textContent = selection.region;
  $('table-note').textContent = 'Amounts in ₹ crore. Debt ratio uses ' +
    (states.includes(selection.region) ? 'GSDP.' : 'GDP.');
  $('table-wrap').innerHTML = '<table aria-label="Fiscal data by year"><thead><tr><th scope="col">Financial year</th><th scope="col">Status</th>' +
    fields.map(([, label]) => '<th scope="col">' + label + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(row => '<tr' + (row.y === selection.year ? ' class="selected"' : '') + '><th scope="row">FY ' + fy(row.y) + '</th><td>' +
      status(row.y) + '</td>' + fields.map(([key]) => '<td>' + (available(row[key]) ? number.format(row[key]) : '—') + '</td>').join('') + '</tr>').join('') +
    '</tbody></table>';
  const chosen = $('table-wrap').querySelector('.selected');
  if (chosen) chosen.setAttribute('aria-current', 'true');
}

const detailSettings = {
  receipts: ['Where revenue comes from', 'Revenue receipts', 'Taxes, transfers and non-tax income.'],
  capital: ['Non-debt capital receipts', 'Reported subtotal', 'Loan recoveries and other capital receipts.'],
  gross: ['Gross debt receipts', 'Internal debt and Centre loans', 'Borrowings received during the year, before repayments.'],
  financing: ['How the deficit is financed', 'Gross fiscal deficit', 'Annual financing flows. Negative entries reduce financing.'],
  liabilities: ['Who the government owes', 'Outstanding liabilities', 'Balances at end-March. Liabilities include bonds, loans and public-account balances.'],
  interest: ['What the government pays interest on', 'Gross interest payments', 'Amounts paid by debt category. The Centre and NSSF are separate where the RBI reports them.']
};
const detailOrder = ['receipts', 'interest', 'capital', 'financing', 'gross', 'liabilities'];
const detailSource = id => id === 'bulletin' ? 'https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=24501' :
  'https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=' + id;

function detailGroups() {
  const { region, year } = selection;
  const details = datasets.details.value;
  const records = details.records[region]?.[year] || {};
  const groups = detailOrder.filter(key => records[key]).map(key => {
    const [title, totalLabel, description] = detailSettings[key];
    return {
      ...records[key], title, totalLabel, help: key === 'interest' && region === india ? 'combined-interest' : key, description: region === india && key === 'interest' ?
        'The combined RBI table reports total interest. See the ownership charts for who held securities at year-end.' : description,
      scope: region, basis: status(year)
    };
  });
  if (region === india || region === aggregate) {
    const holdings = details.holdings[year] || {};
    const scopes = region === india ? [
      ['Central Government Dated Securities', 'Who holds Union government bonds'],
      ['State Governments Securities', 'Who holds state government bonds'],
      ['Treasury Bills', 'Who holds Treasury bills']
    ] : [['State Governments Securities', 'Who holds state government bonds']];
    scopes.forEach(([scope, title]) => {
      if (!holdings[scope]) return;
      groups.push({...holdings[scope], title, totalLabel: 'Securities outstanding',
        description: 'Share held by investor group at end-March. The RBI reports ownership shares separately from interest paid.',
        scope, basis: 'End-March holdings', shares: true, help: 'holdings'});
    });
  }
  return groups;
}

function detailValue(value, shares) {
  return available(value) ? shares ? percent(value) : money(value) : '—';
}

function renderFiscalDetails() {
  const groups = detailGroups();
  $('details-content').innerHTML = groups.map(group => {
    const values = group.items.map(([, value]) => value).filter(available);
    const min = Math.min(0, ...values);
    const max = Math.max(0, ...values);
    const span = max - min || 1;
    const zero = -min / span * 100;
    const rows = group.items.map(([label, value]) => {
      const width = available(value) ? Math.abs(value) / span * 100 : 0;
      const left = value >= 0 ? zero : zero - width;
      return '<div class="detail-row"><dt>' + label + '</dt><dd title="' +
        (group.shares ? detailValue(value, true) : exactMoney(value)) + '">' + detailValue(value, group.shares) +
        '</dd><div class="rank-track" aria-hidden="true"><span class="rank-fill ' + (value < 0 ? 'negative' : '') +
        '" style="--left:' + left + '%;--width:' + width + '%"></span></div></div>';
    }).join('');
    return '<section class="panel detail-card"><div class="panel-head"><div><div class="help-heading"><h2>' + group.title +
      '</h2>' + helpButton(group.help, group.title) + '</div><p>' + group.description + '</p></div></div><div class="detail-total"><span>' + group.totalLabel +
      '</span><strong title="' + exactMoney(group.total) + '">' + money(group.total) + '</strong></div>' +
      (rows ? '<dl class="detail-lines">' + rows + '</dl>' : '') +
      '<div class="detail-foot"><span>FY ' + fy(selection.year) + ' · ' + group.basis + '</span><a href="' +
      detailSource(group.source) + '" target="_blank" rel="noopener">RBI source table</a></div></section>';
  }).join('');
}

function detailCsv() {
  const headers = ['Geography', 'Financial year', 'Basis', 'Section', 'Scope', 'Line item', 'Value', 'Unit', 'Source'];
  const rows = detailGroups().flatMap(group => {
    const common = [selection.region, fy(selection.year), group.basis, group.title, group.scope];
    const address = detailSource(group.source);
    return [
      [...common, group.totalLabel, group.total, '₹ crore', address],
      ...group.items.map(([label, amount]) => [...common, label, amount ?? '', group.shares ? '%' : '₹ crore', address])
    ];
  });
  return [headers, ...rows];
}

function exportCsv() {
  let records;
  let label;
  if (selection.route === 'compare') {
    label = 'state-rankings-' + selection.year;
    records = [['Rank', 'Government', 'Financial year', 'Status', metrics[selection.metric][0] + (selection.metric === 'g' ? '' : ' (₹ crore)')],
      ...rankedRows().map((row, index) => [index + 1, row.region, fy(row.y), status(row.y), row[selection.metric]])];
  } else if (selection.route === 'details') {
    label = 'breakdown-' + selection.region.toLowerCase().replace(/[^a-z]+/g, '-') + '-' + selection.year;
    records = detailCsv();
  } else {
    const rows = tableRows();
    const fields = fieldsFor(rows);
    label = selection.region.toLowerCase().replace(/[^a-z]+/g, '-');
    records = [['Government', 'Financial year', 'Status', 'Debt status', ...fields.map(([key, field]) => field + (key === 'g' ? '' : ' (₹ crore)'))],
      ...rows.map(row => [selection.region, fy(row.y), status(row.y), available(row.d) ? status(row.y) : '',
        ...fields.map(([key]) => row[key] ?? '')])];
  }
  const value = cell => '"' + String(cell).replaceAll('"', '""') + '"';
  const file = new Blob(['\ufeff', records.map(record => record.map(value).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'india-fiscal-' + label + '.csv';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function copyViewLink() {
  const url = new URL(location.href);
  url.search = new URLSearchParams({
    region: selection.region,
    year: selection.year,
    trend: selection.trend,
    metric: selection.metric
  });
  url.hash = selection.route;
  try {
    await navigator.clipboard.writeText(url.href);
    const share = $('share');
    share.lastChild.textContent = 'Link copied';
    setTimeout(() => { share.lastChild.textContent = 'Copy link'; }, 1500);
  } catch {
    window.prompt('Copy the link to this view', url.href);
  }
}

function syncRoute() {
  const section = location.hash.slice(1);
  const route = section === 'disclaimer' ? 'sources' : section;
  selection.route = Object.hasOwn(routes, route) ? route : 'overview';
  render();
  if (section === 'disclaimer') {
    const disclaimer = $('disclaimer');
    disclaimer.focus({ preventScroll: true });
    disclaimer.scrollIntoView();
    return;
  }
  window.scrollTo(0, 0);
}

regionSelect.addEventListener('change', () => { selection.region = regionSelect.value; render(); });
yearSelect.addEventListener('change', () => { selection.year = Number(yearSelect.value); render(); });
$('metric').addEventListener('change', event => { selection.metric = event.target.value; render(); });
$('rankings').addEventListener('click', event => {
  const button = event.target.closest('[data-region]');
  if (!button) return;
  selection.region = button.dataset.region;
  if (!available(pick(selection.region, selection.year).r)) selection.trend = 'debt';
  location.hash = 'overview';
});
trendButtons.forEach(button => button.addEventListener('click', () => switchTrend(button.dataset.trend)));
$('download').addEventListener('click', exportCsv);
$('data-retry').addEventListener('click', () => {
  const dataset = pendingDataset();
  if (dataset?.state !== 'error') return;
  dataset.state = 'idle';
  dataset.retry = true;
  render();
});
$('share').hidden = location.protocol === 'file:';
$('share').addEventListener('click', copyViewLink);
window.addEventListener('hashchange', syncRoute);
syncRoute();
