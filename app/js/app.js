import {DEFAULT_SETTINGS, MAX_POTS, parseAmount, totals, potRows, potsError, suggestions, yearOverview, isColor, textOn, ICONS, potIcon, moved, matchesSearch, dropIndex, iconGroups, sharesDiffer, replacePots,
  isValidDate, todayISO, shiftMonth, entriesIn, formatEuro, nextOrder, addColor, replaceColor, hsvToHex, hexToHsv, repeatable, cardRows, spentIn, goalInfo, calendarDays, FONTS, fontById, fontStack, fontLinks} from './calc.js';
import {connect, toBackup, fromBackup} from './store.js';
import {createLocal} from './local.js';

const $ = id => document.getElementById(id);
// Op claude.ai komt window.claude mee; als gewone website bewaart de app op het toestel.
const NO_CONNECTION = window.claude ? 'Open deze pagina via claude.ai en log in.'
  : 'Deze browser kan niets opslaan of de opgeslagen gegevens niet lezen. Verlaat de privémodus of zet siteopslag aan.';
const SLOW_MS = 10000;

const state = {entries: [], expenses: [], openPot: null, kind: 'income', settings: DEFAULT_SETTINGS, settingsBroken: false, draft: [], busy: false, year: null, ready: false, month: todayISO().slice(0, 7), editing: null, pending: null};
let store = null;
let downloads = null;

const monthName = new Intl.DateTimeFormat('nl-BE', {month: 'long', year: 'numeric'});
const longDate = new Intl.DateTimeFormat('nl-BE', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'});
const shortMonth = new Intl.DateTimeFormat('nl-BE', {month: 'short'});
const dayName = new Intl.DateTimeFormat('nl-BE', {day: '2-digit', month: '2-digit'});
const asDate = iso => new Date(`${iso}T12:00:00`);

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

// Zolang er niets betrouwbaars geladen is, tonen we streepjes in plaats van nullen.
function renderTotals(entries, incomeNode, potsNode) {
  const known = state.ready || entries.length > 0;
  const sum = totals(entries);
  const amount = cents => known ? formatEuro(cents) : '—';
  incomeNode.textContent = amount(sum.income);
  potsNode.replaceChildren(...potRows(entries, state.settings).map(pot => {
    const name = element('span', pot.name);
    if (pot.percent !== null) name.append(element('small', `${pot.percent}%`));
    const item = element('li');
    item.append(name, element('strong', amount(pot.cents)));
    return item;
  }));
}

// Met onleesbare instellingen zou een nieuwe inkomst de verkeerde verdeling krijgen.
// Tijdens het bewaren van de potjes mag er niets anders geschreven worden.
const editable = () => state.ready && !state.settingsBroken && !state.busy;
const currentParts = () => state.settings.pots.map(({id, percent}) => ({id, percent}));

function icon(path) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const line = document.createElementNS(svg.namespaceURI, 'path');
  line.setAttribute('d', path);
  svg.append(line);
  return svg;
}

function renderCards(entries) {
  const known = state.ready || entries.length > 0;
  $('income').textContent = known ? formatEuro(totals(entries).income) : '—';
  $('pots').replaceChildren(...currentRows().map(pot => {
    const name = element('span', pot.name);
    if (pot.percent !== null) name.append(element('small', `${pot.percent}%`));
    const button = element('button');
    button.type = 'button';
    button.className = 'card';
    button.append(icon(ICONS[pot.icon].path), name, element('strong', known ? formatEuro(pot.balance) : '—'));
    const moves = [pot.received > 0 && `+ ${formatEuro(pot.received)}`, pot.spent > 0 && `− ${formatEuro(pot.spent)}`].filter(Boolean);
    if (known && moves.length) button.append(element('em', moves.join(' · ')));
    const goal = goalOf(pot.id);
    if (known && goal) button.append(progress(pot.balance, goal), element('em', `van ${formatEuro(goal)}`));
    button.addEventListener('click', () => openPot(pot.id));
    const card = element('li');
    card.classList.toggle('short', known && pot.balance < 0);
    card.append(button);
    return card;
  }));
}

const goalOf = id => state.settings.pots.find(p => p.id === id)?.goal;
function progress(balance, goal) {
  const bar = element('progress');
  bar.max = goal;
  bar.value = Math.max(0, Math.min(balance, goal));
  return bar;
}
function goalText(pot, goal) {
  const {left, months} = goalInfo(state.entries, pot.id, pot.balance, goal, state.month);
  const of = `${formatEuro(pot.balance)} van ${formatEuro(goal)}`;
  if (!left) return `${of} · Doel bereikt`;
  const wait = months === null ? '' : months === 1 ? ', ongeveer 1 maand' : `, ongeveer ${months} maanden`;
  return `${of} · nog ${formatEuro(left)}${wait}`;
}

const currentRows = () => cardRows(state.entries, state.expenses, state.settings, state.month);

// Geeft elk bedrag zijn lengte mee, zodat de stijl het kleiner kan maken tot het in zijn vak past.
function fitAmounts() {
  for (const node of document.querySelectorAll('.hero strong, .cards strong, .income strong, .pots strong, .entries strong, .months small')) {
    node.style.setProperty('--len', node.textContent.length);
  }
}

// Het venster van één potje: saldo, en de uitgaven van de getoonde maand.
function renderPot() {
  const pot = currentRows().find(r => r.id === state.openPot);
  if (!pot) return $('pot-dialog').close();
  $('pot-title').textContent = pot.name;
  $('pot-balance').textContent = formatEuro(pot.balance);
  $('pot-short').hidden = pot.balance >= 0;
  $('pot-dialog').classList.toggle('short', pot.balance < 0);
  $('expense-add').disabled = !editable();
  const goal = goalOf(pot.id);
  $('goal').hidden = !goal;
  if (goal) {
    $('goal-bar').max = goal;
    $('goal-bar').value = Math.max(0, Math.min(pot.balance, goal));
    $('goal-text').textContent = goalText(pot, goal);
  }
  // Een verwijderd potje krijgt niets meer bij, dus ook geen doel.
  $('goal-open').hidden = !state.settings.pots.some(p => p.id === pot.id) || !$('goal-form').hidden;
  $('goal-open').textContent = goal ? 'Spaardoel wijzigen' : 'Spaardoel instellen';
  $('goal-open').disabled = $('goal-save').disabled = $('goal-clear').disabled = !editable();
  $('goal-clear').hidden = !goal;
  $('expense-heading').textContent = `Uitgaven in ${monthName.format(asDate(`${state.month}-01`))}`;
  const list = entriesIn(state.expenses, state.month).filter(x => x.pot === pot.id);
  $('expense-empty').hidden = list.length > 0;
  $('expense-list').replaceChildren(...list.map(x => {
    const button = element('button');
    button.type = 'button';
    button.disabled = !editable();
    button.append(element('span', dayName.format(asDate(x.date))),
      element('span', x.description || 'Uitgave'), element('strong', `− ${formatEuro(x.cents)}`));
    button.addEventListener('click', () => openForm(x, 'expense'));
    const item = element('li');
    item.append(button);
    return item;
  }));
  fitAmounts();
}

function openPot(id) {
  state.openPot = id;
  $('goal-form').hidden = true;
  renderPot();
  $('pot-dialog').showModal();
}

function render() {
  $('month').textContent = monthName.format(asDate(`${state.month}-01`));
  const inMonth = entriesIn(state.entries, state.month);
  renderCards(inMonth);
  renderYear();
  if ($('pot-dialog').open) renderPot();

  $('entries').replaceChildren(...inMonth.map(entry => {
    const button = element('button');
    button.type = 'button';
    button.disabled = !editable();
    button.append(element('span', dayName.format(asDate(entry.date))),
      element('span', entry.description), element('strong', formatEuro(entry.cents)));
    button.addEventListener('click', () => openForm(entry));
    const item = element('li');
    item.append(button);
    return item;
  }));
  $('empty').hidden = !state.ready || inMonth.length > 0;
  const again = state.ready ? repeatable(state.entries, state.month, todayISO()) : null;
  $('repeat').hidden = !again;
  if (again) $('repeat').textContent = `Zelfde als vorige maand · ${formatEuro(again.cents)}`;
  $('repeat').disabled = !editable() || state.repeating;
  $('add').disabled = $('edit-pots').disabled = $('export').disabled = !editable();
  $('import').disabled = !state.ready || state.busy;
  $('busy').hidden = !state.busy;
  fitAmounts();
}

// Elk geopend formulier krijgt een nummer, zodat een trage bewaaractie weet of haar formulier er nog is.
let formNumber = 0;

// Per maand twee staafjes op dezelfde schaal: inkomen en uitgaven. De bedragen staan als tekst bij de maanden.
function renderChart(overview) {
  const max = Math.max(...overview.flatMap(m => [m.income, m.spent]));
  $('chart').hidden = !max;
  if (!max) return;
  $('chart-max').textContent = `hoogste ${formatEuro(max)}`;
  $('chart-bars').replaceChildren(...overview.map(({month, income, spent}) => {
    const column = element('div');
    column.title = `${monthName.format(asDate(`${month}-01`))}: inkomen ${formatEuro(income)}, uitgegeven ${formatEuro(spent)}`;
    const bars = element('span');
    for (const cents of [income, spent]) {
      const bar = element('i');
      // Een klein bedrag blijft als streepje zichtbaar.
      bar.style.height = cents ? `max(2px, ${cents / max * 100}%)` : '0';
      bars.append(bar);
    }
    column.append(bars, element('b', shortMonth.format(asDate(`${month}-01`)).slice(0, 1).toUpperCase()));
    return column;
  }));
}

function renderYear() {
  const year = String(state.year ?? state.month.slice(0, 4));
  $('year').textContent = year;
  $('year-title').textContent = `Totaal ${year}`;
  renderTotals(entriesIn(state.entries, year), $('year-income'), $('year-pots'));
  $('year-spent').textContent = state.ready ? formatEuro(spentIn(state.expenses, year)) : '—';
  const overview = yearOverview(state.entries, year, state.expenses);
  renderChart(overview);
  $('months').replaceChildren(...overview.map(({month, income, spent}) => {
    const button = element('button');
    button.type = 'button';
    button.setAttribute('aria-current', String(month === state.month));
    button.append(element('span', shortMonth.format(asDate(`${month}-01`))),
      element('small', income > 0 ? formatEuro(income) : '—'));
    if (spent > 0) button.append(element('small', `− ${formatEuro(spent)}`));
    button.addEventListener('click', () => {
      state.month = month;
      $('year-dialog').close();
      render();
    });
    const item = element('li');
    item.append(button);
    return item;
  }));
  fitAmounts();
}

// Eén formulier voor inkomsten en uitgaven.
function openForm(entry, kind = 'income') {
  state.kind = kind;
  const what = kind === 'expense' ? 'Uitgave' : 'Inkomst';
  $('delete-question').textContent = `Deze ${what.toLowerCase()} verwijderen?`;
  formNumber += 1;
  $('save-failure').textContent = '';
  state.editing = entry;
  $('form-title').textContent = entry ? `${what} wijzigen` : `${what} toevoegen`;
  $('amount').value = entry ? (entry.cents / 100).toFixed(2).replace('.', ',') : '';
  $('date').value = entry ? entry.date : todayISO();
  showDate();
  $('description').value = entry ? entry.description : '';
  $('form-error').textContent = '';
  $('delete').hidden = !entry;
  $('save').disabled = false;
  $('form-dialog').showModal();
}

// Geeft alleen true als de actie lukte én het formulier nog open is.
async function write(action, failure) {
  const number = formNumber;
  const stillOpen = () => number === formNumber && $('form-dialog').open;
  $('form-error').textContent = '';
  $('save').disabled = $('delete-yes').disabled = true;
  try {
    await action();
    return stillOpen();
  } catch {
    // Is het formulier intussen gesloten, dan komt de melding op het hoofdscherm.
    $(stillOpen() ? 'form-error' : 'save-failure').textContent = failure;
    return false;
  } finally {
    if (number === formNumber) $('save').disabled = $('delete-yes').disabled = false;
  }
}

$('form').addEventListener('submit', async event => {
  event.preventDefault();
  const cents = parseAmount($('amount').value);
  const date = $('date').value;
  if (cents === null) {
    $('form-error').textContent = 'Vul een bedrag groter dan 0 in, zonder punt voor duizendtallen (bv. 2000 of 2000,50).';
    return;
  }
  if (!isValidDate(date)) {
    $('form-error').textContent = 'Kies een geldige datum.';
    return;
  }
  const expense = state.kind === 'expense';
  const entry = {id: state.editing?.id ?? crypto.randomUUID(), cents, date, description: $('description').value.trim(),
    ...(expense ? {pot: state.editing?.pot ?? state.openPot} : {parts: state.editing?.parts ?? currentParts()})};
  // Een tweede tik tijdens het bewaren mag geen tweede inkomst maken.
  state.editing = entry;
  if (await write(() => (expense ? store.putExpense : store.put)(entry), 'Opslaan is niet gelukt.')) {
    state.month = date.slice(0, 7);
    state.year = null;
    $('form-dialog').close();
    render();
  }
});

// Vensters die van onderen in beeld schuiven en op dezelfde manier weer weggaan.
const closingSheets = new Set();
function slideSheet(sheet, open) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return [];
  const timing = {duration: open ? 300 : 220, easing: open ? 'cubic-bezier(.2, .8, .2, 1)' : 'ease-in', fill: open ? 'none' : 'forwards'};
  const inOrOut = frames => open ? frames : [...frames].reverse();
  return [
    sheet.animate(inOrOut([{transform: 'translateY(100%)'}, {transform: 'none'}]), timing),
    sheet.animate(inOrOut([{opacity: 0}, {opacity: 1}]), {...timing, pseudoElement: '::backdrop'}),
  ];
}
function openSheet(sheet) {
  sheet.showModal();
  slideSheet(sheet, true);
}
// Geeft false als er al gesloten wordt, zodat dubbel tikken niets twee keer doet.
async function closeSheet(sheet) {
  if (!sheet.open || closingSheets.has(sheet)) return false;
  closingSheets.add(sheet);
  const moves = slideSheet(sheet, false);
  await Promise.all(moves.map(move => move.finished));
  sheet.close();
  moves.forEach(move => move.cancel());
  closingSheets.delete(sheet);
  return true;
}
for (const sheet of [$('delete-dialog'), $('date-dialog')]) {
  sheet.addEventListener('cancel', event => { event.preventDefault(); closeSheet(sheet); });
}
$('delete').addEventListener('click', () => openSheet($('delete-dialog')));
$('delete-no').addEventListener('click', () => closeSheet($('delete-dialog')));

// Het datumveld is een knop met een eigen kalender; #date onthoudt de gekozen dag.
let calendarMonth = '';
function showDate() {
  $('date-text').textContent = longDate.format(asDate($('date').value));
}
function renderCalendar() {
  $('date-month').textContent = monthName.format(asDate(`${calendarMonth}-01`));
  const {blank, days} = calendarDays(calendarMonth);
  const today = todayISO();
  $('date-grid').replaceChildren(
    ...['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map(day => element('span', day)),
    ...Array.from({length: blank}, () => element('i')),
    ...days.map(day => {
      const button = element('button', String(Number(day.slice(8))));
      button.type = 'button';
      button.setAttribute('aria-label', longDate.format(asDate(day)));
      button.setAttribute('aria-pressed', String(day === $('date').value));
      if (day === today) button.setAttribute('aria-current', 'date');
      button.addEventListener('click', () => {
        $('date').value = day;
        showDate();
        closeSheet($('date-dialog'));
      });
      return button;
    }));
}
$('date-open').addEventListener('click', () => {
  calendarMonth = $('date').value.slice(0, 7);
  renderCalendar();
  openSheet($('date-dialog'));
});
$('date-prev').addEventListener('click', () => { calendarMonth = shiftMonth(calendarMonth, -1); renderCalendar(); });
$('date-next').addEventListener('click', () => { calendarMonth = shiftMonth(calendarMonth, 1); renderCalendar(); });
// Een tik naast de kalender sluit haar.
$('date-dialog').addEventListener('click', event => {
  if (event.target === $('date-dialog') && event.clientY < $('date-dialog').getBoundingClientRect().top) closeSheet($('date-dialog'));
});
$('delete-yes').addEventListener('click', async () => {
  // Eerst het vraagvenster dicht: een foutmelding komt in het formulier eronder.
  if (!(await closeSheet($('delete-dialog')))) return;
  if (await write(() => store.remove(state.editing.id), 'Verwijderen is niet gelukt.')) $('form-dialog').close();
});
$('cancel').addEventListener('click', () => $('form-dialog').close());
$('add').addEventListener('click', () => openForm(null));
$('expense-add').addEventListener('click', () => openForm(null, 'expense'));
$('pot-close').addEventListener('click', () => $('pot-dialog').close());
$('goal-open').addEventListener('click', () => {
  const goal = goalOf(state.openPot);
  $('goal-amount').value = goal ? (goal / 100).toFixed(2).replace('.', ',') : '';
  $('goal-error').textContent = '';
  $('goal-form').hidden = false;
  renderPot();
  $('goal-amount').focus();
});
async function saveGoal(goal) {
  if (!editable()) return;
  const pots = state.settings.pots.map(p => p.id === state.openPot ? {...p, goal} : p);
  $('goal-error').textContent = '';
  try {
    await store.putSettings(replacePots(state.settings, pots));
    $('goal-form').hidden = true;
    renderPot();
  } catch {
    $('goal-error').textContent = 'Opslaan is niet gelukt.';
  }
}
$('goal-form').addEventListener('submit', event => {
  event.preventDefault();
  const cents = parseAmount($('goal-amount').value);
  if (cents === null) {
    $('goal-error').textContent = 'Vul een bedrag groter dan 0 in, zonder punt voor duizendtallen (bv. 1500).';
    return;
  }
  saveGoal(cents);
});
$('goal-clear').addEventListener('click', () => saveGoal(undefined));
$('repeat').addEventListener('click', async () => {
  const again = repeatable(state.entries, state.month, todayISO());
  if (!again || !editable() || state.repeating) return;
  // Geblokkeerd tot het bewaren klaar is, anders geeft dubbel tikken twee keer loon.
  state.repeating = true;
  $('save-failure').textContent = '';
  render();
  try {
    await store.put({id: crypto.randomUUID(), ...again, parts: currentParts()});
  } catch {
    $('save-failure').textContent = 'Opslaan is niet gelukt.';
  }
  state.repeating = false;
  render();
});
$('prev').addEventListener('click', () => { state.month = shiftMonth(state.month, -1); render(); });
$('next').addEventListener('click', () => { state.month = shiftMonth(state.month, 1); render(); });

$('month').addEventListener('click', () => {
  state.year = Number(state.month.slice(0, 4));
  renderYear();
  $('year-dialog').showModal();
});
$('year-prev').addEventListener('click', () => { state.year -= 1; renderYear(); });
$('year-next').addEventListener('click', () => { state.year += 1; renderYear(); });
$('year-close').addEventListener('click', () => $('year-dialog').close());

$('open-settings').addEventListener('click', () => {
  $('backup-message').textContent = '';
  // De voorbeelden op de tegels hebben hun lettertype nodig; pas nu laden.
  FONTS.forEach(loadFont);
  $('settings-dialog').showModal();
});
$('settings-close').addEventListener('click', () => $('settings-dialog').close());

// Alleen een voorkeur voor dit toestel; zonder opslag blijft het bij "Automatisch".
const THEME_KEY = 'vier-potjes-weergave';
// Een eigen attribuut, zodat de weergave van claude.ai de gekozen stijl niet overschrijft.
function applyTheme(theme) {
  if (theme === 'light') document.documentElement.dataset.look = 'light';
  else delete document.documentElement.dataset.look;
}
// Een eerder bewaarde keuze "donker" valt samen met de standaard.
try { $('theme').value = localStorage.getItem(THEME_KEY) === 'light' ? 'light' : ''; } catch {}
applyTheme($('theme').value);
$('theme').addEventListener('change', () => {
  applyTheme($('theme').value);
  try { localStorage.setItem(THEME_KEY, $('theme').value); } catch {}
});

// Lettertype: ook een voorkeur voor dit toestel. De standaard staat al in de pagina en de stijl.
const FONT_KEY = 'vier-potjes-letter';
const loadedFonts = new Set([FONTS[0].id]);
function loadFont(font) {
  if (loadedFonts.has(font.id)) return;
  loadedFonts.add(font.id);
  for (const href of fontLinks(font)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.append(link);
  }
}
function applyFont(font) {
  loadFont(font);
  if (font === FONTS[0]) document.documentElement.style.removeProperty('--font');
  else document.documentElement.style.setProperty('--font', fontStack(font));
  for (const tile of $('font-tiles').children) tile.setAttribute('aria-pressed', String(tile.dataset.font === font.id));
}
$('font-tiles').replaceChildren(...FONTS.map(font => {
  const tile = element('button');
  tile.type = 'button';
  tile.dataset.font = font.id;
  const sample = element('b', 'Aa 12');
  sample.style.fontFamily = fontStack(font);
  tile.append(sample, element('small', font.name));
  tile.addEventListener('click', () => {
    applyFont(font);
    try { localStorage.setItem(FONT_KEY, font.id); } catch {}
  });
  return tile;
}));
let savedFont = null;
try { savedFont = localStorage.getItem(FONT_KEY); } catch {}
applyFont(fontById(savedFont));

const COLOR_KEY = 'vier-potjes-kleur';
const COLORS = [['Groen', '#5cff4a'], ['Blauw', '#3b9dff'], ['Paars', '#9b6bff'], ['Roze', '#ff5fa8'], ['Oranje', '#ff9f1c'], ['Rood', '#ff4d4d']];

let currentColor = COLORS[0][1];
function showColor(color) {
  document.documentElement.style.setProperty('--base', color);
  document.documentElement.style.setProperty('--on-accent', textOn(color));
}
function applyColor(color) {
  currentColor = color;
  showColor(color);
  const buttons = [...$('swatches').querySelectorAll('[data-color]')];
  for (const button of buttons) {
    if (button.classList.contains('edit-own')) button.classList.toggle('current', button.dataset.color === color);
    else button.setAttribute('aria-pressed', String(button.dataset.color === color));
  }
}
function chooseColor(color) {
  applyColor(color);
  try { localStorage.setItem(COLOR_KEY, color); } catch {}
}

const OWN_KEY = 'vier-potjes-eigen-kleuren';
const fixedColors = COLORS.map(([, color]) => color);
let ownColors = [];
let editing = false;
const PENCIL = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/></svg>';
function renderSwatches() {
  $('swatches').querySelectorAll(':scope > :not(#color-own)').forEach(b => b.remove());
  if (ownColors.length === 0) editing = false;
  const all = [...COLORS, ...ownColors.map(color => [`Eigen kleur ${color}`, color])];
  $('color-own').before(...all.map(([name, color]) => {
    if (editing && ownColors.includes(color)) return editSwatch(color);
    const button = element('button');
    button.type = 'button';
    button.dataset.color = color;
    button.style.background = color;
    button.setAttribute('aria-label', name);
    button.addEventListener('click', () => chooseColor(color));
    return button;
  }));
  $('color-edit').hidden = ownColors.length === 0;
  $('color-edit').setAttribute('aria-pressed', String(editing));
  // Staat de lijst opnieuw, dan klopt ook weer welk bolletje ingedrukt is.
  applyColor(currentColor);
}
// In de aanpasstand opent een eigen kleur het kleurvenster.
function editSwatch(color) {
  const swatch = element('button');
  swatch.type = 'button';
  swatch.className = 'edit-own';
  swatch.dataset.color = color;
  swatch.style.background = color;
  swatch.title = 'Kleur aanpassen';
  swatch.setAttribute('aria-label', `Kleur ${color} aanpassen`);
  swatch.insertAdjacentHTML('beforeend', PENCIL);
  swatch.addEventListener('click', () => openPicker(color));
  const remove = element('button', '✕');
  remove.type = 'button';
  remove.className = 'color-remove';
  remove.setAttribute('aria-label', `Kleur ${color} verwijderen`);
  remove.addEventListener('click', () => removeColor(color));
  const box = element('span');
  box.className = 'own-edit';
  box.append(swatch, remove);
  return box;
}
function changeColor(old, color) {
  ownColors = replaceColor(ownColors, old, color, fixedColors);
  try { localStorage.setItem(OWN_KEY, JSON.stringify(ownColors)); } catch {}
  editing = false;
  renderSwatches();
  chooseColor(color);
  $('color-edit').focus();
}
function setEditing(on) {
  editing = on;
  renderSwatches();
  // Alleen bij het openen van de aanpasstand ploppen de eigen kleuren een voor een.
  $('swatches').querySelectorAll('.own-edit').forEach((box, i) => {
    box.style.setProperty('--i', i);
    box.classList.add('plop');
  });
}
function removeColor(color) {
  const active = currentColor === color;
  ownColors = ownColors.filter(c => c !== color);
  try { localStorage.setItem(OWN_KEY, JSON.stringify(ownColors)); } catch {}
  renderSwatches();
  // Anders komt de kleur bij de volgende start terug in de lijst.
  if (active) chooseColor(fixedColors[0]);
  (ownColors.length ? $('color-edit') : $('color-own')).focus();
}
$('settings-dialog').addEventListener('close', () => setEditing(false));
$('color-edit').addEventListener('click', () => setEditing(!editing));
// Zet een eigen kleur als bolletje in de lijst en bewaart ze op dit toestel.
function keepColor(color) {
  ownColors = addColor(ownColors, color, fixedColors);
  renderSwatches();
  try { localStorage.setItem(OWN_KEY, JSON.stringify(ownColors)); } catch {}
}
try {
  const saved = JSON.parse(localStorage.getItem(OWN_KEY));
  if (Array.isArray(saved)) ownColors = saved.reduce((list, c) => addColor(list, c, fixedColors), []);
} catch {}
renderSwatches();
let color = COLORS[0][1];
try {
  const saved = localStorage.getItem(COLOR_KEY);
  if (isColor(saved)) color = saved;
} catch {}
// Een eigen kleur van vroeger hoort ook in de lijst.
keepColor(color);
applyColor(color);
// Het eigen kleurvenster. Tijdens het kiezen verandert de app mee; pas het vinkje bewaart.
let picker = {old: null, h: 0, s: 0, v: 0};
const clamp = n => Math.min(1, Math.max(0, n));
function drawPicker() {
  const {h, s, v} = picker;
  const hex = hsvToHex(h, s, v);
  $('color-field').style.setProperty('--hue', h);
  $('color-knob').style.left = `${s * 100}%`;
  $('color-knob').style.top = `${(1 - v) * 100}%`;
  $('color-knob').style.background = hex;
  $('color-hue').value = Math.round(h);
  $('color-code').textContent = hex.toUpperCase();
  $('color-after').style.background = hex;
  $('color-after').style.color = textOn(hex);
  $('color-field').setAttribute('aria-valuenow', Math.round(s * 100));
  $('color-field').setAttribute('aria-valuetext', `felheid ${Math.round(s * 100)}%, helderheid ${Math.round(v * 100)}%`);
  showColor(hex);
}
function openPicker(old = null) {
  picker = {old, ...hexToHsv(old ?? currentColor)};
  $('color-title').textContent = old ? 'Kleur aanpassen' : 'Nieuwe kleur';
  // Alleen bij aanpassen is er een vorige kleur om mee te vergelijken.
  $('color-compare').hidden = !old;
  if (old) {
    $('color-before').style.background = old;
    $('color-before').style.color = textOn(old);
  }
  drawPicker();
  $('color-dialog').showModal();
}
function pointTo(event) {
  const box = $('color-field').getBoundingClientRect();
  picker.s = clamp((event.clientX - box.left) / box.width);
  picker.v = 1 - clamp((event.clientY - box.top) / box.height);
  drawPicker();
}
$('color-field').addEventListener('pointerdown', event => {
  $('color-field').setPointerCapture(event.pointerId);
  pointTo(event);
});
$('color-field').addEventListener('pointermove', event => {
  if ($('color-field').hasPointerCapture(event.pointerId)) pointTo(event);
});
$('color-field').addEventListener('keydown', event => {
  const step = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[event.key];
  if (!step) return;
  event.preventDefault();
  const size = event.shiftKey ? .1 : .02;
  picker.s = clamp(picker.s + step[0] * size);
  picker.v = clamp(picker.v + step[1] * size);
  drawPicker();
});
$('color-hue').addEventListener('input', () => { picker.h = Number($('color-hue').value); drawPicker(); });
$('color-own').addEventListener('click', () => openPicker());
$('color-before').addEventListener('click', () => { picker = {old: picker.old, ...hexToHsv(picker.old)}; drawPicker(); });
$('color-cancel').addEventListener('click', () => $('color-dialog').close());
// Zonder vinkje sluiten (kruisje of Escape) zet de vorige kleur terug.
$('color-dialog').addEventListener('close', () => showColor(currentColor));
$('color-ok').addEventListener('click', () => {
  const {old, h, s, v} = picker;
  const hex = hsvToHex(h, s, v);
  currentColor = hex;
  $('color-dialog').close();
  if (old) return changeColor(old, hex);
  keepColor(hex);
  chooseColor(hex);
});

$('export').addEventListener('click', async () => {
  try {
    await downloads.save({filename: `vier-potjes-${todayISO()}.json`, data: toBackup(state.entries, state.settings, state.expenses)});
  } catch {
    // Geweigerd door de gebruiker: niets melden.
  }
});

$('import').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', async () => {
  const file = $('file').files[0];
  $('file').value = '';
  if (!file) return;
  state.pending = fromBackup(await file.text().catch(() => ''));
  $('backup-message').textContent = state.pending ? '' : 'Dit bestand is geen geldige reservekopie.';
  if (!state.pending) return;
  const {entries, expenses, settings} = state.pending;
  $('import-question').textContent = `${entries.length} inkomsten en ${expenses.length} uitgaven terugzetten? Er wordt niets gewist; wat al bestaat wordt overschreven met wat in het bestand staat.`
    + (settings ? ' De potjes uit het bestand vervangen je huidige potjes.' : '');
  $('import-dialog').showModal();
});
$('import-no').addEventListener('click', () => $('import-dialog').close());
$('import-yes').addEventListener('click', async () => {
  $('import-dialog').close();
  const {entries, expenses, settings} = state.pending;
  let done = 0;
  try {
    $('backup-message').textContent = 'Bezig met terugzetten…';
    for (const entry of entries) {
      await store.put(entry);
      done += 1;
    }
    for (const expense of expenses) {
      await store.putExpense(expense);
      done += 1;
    }
    if (settings) await store.putSettings(replacePots(state.settings, settings.pots, settings.oldNames));
    $('backup-message').textContent = `${done} boekingen teruggezet.`;
  } catch {
    $('backup-message').textContent = `Terugzetten is niet gelukt na ${done} van ${entries.length + expenses.length} boekingen. Probeer het opnieuw.`;
  }
});

// Potjes aanpassen
let potsNumber = 0;
const draftPots = () => state.draft.map(p => ({id: p.id, name: p.name, icon: p.icon, goal: p.goal,
  percent: /^\s*\d{1,3}\s*$/.test(p.percent) ? Number(p.percent) : NaN}));

function potsStep(step) {
  $('pot-add').hidden = step !== 'edit';
  $('pots-form').hidden = step !== 'edit';
  $('scope').hidden = step !== 'scope';
  $('scope-confirm').hidden = step !== 'confirm';
  $('pots-message').textContent = '';
}

function showSum() {
  const sum = draftPots().reduce((a, p) => a + (p.percent || 0), 0);
  $('pot-total').textContent = `Samen: ${sum}%`;
  const full = state.draft.length >= MAX_POTS;
  $('pot-add').disabled = full;
  const names = suggestions(state.draft, state.suggestionOrder);
  // Vernieuwen heeft alleen zin als er meer zijn dan er getoond worden.
  $('suggestion-refresh').hidden = suggestions(state.draft, nextOrder(names)).join() === names.join();
  $('suggestions').hidden = full || names.length === 0;
  // Alleen opnieuw opbouwen als er andere namen zijn, anders speelt de animatie bij elke toets af.
  const box = $('suggestion-buttons');
  if (box.dataset.names !== names.join()) {
    box.dataset.names = names.join();
    box.replaceChildren(...names.map((name, i) => {
      const button = element('button', `+ ${name}`);
      button.type = 'button';
      button.style.setProperty('--i', i);
      button.addEventListener('click', () => addPot(name, 'percent'));
      return button;
    }));
  }
}

// Voegt een rij toe en zet de cursor in het veld dat nog ingevuld moet worden.
function addPot(name, focus) {
  state.draft.push({id: crypto.randomUUID(), name, percent: ''});
  $('pot-search').value = '';
  renderFields();
  $('pot-fields').lastElementChild.querySelector(focus === 'percent' ? 'input.percent' : 'input').focus();
}

function field(pot, key, label) {
  const input = element('input');
  input.value = pot[key];
  input.setAttribute('aria-label', label);
  input.autocomplete = 'off';
  input.addEventListener('input', () => { pot[key] = input.value; showSum(); });
  return input;
}

function iconButton(key, label, onClick) {
  const button = element('button');
  button.type = 'button';
  button.setAttribute('aria-label', label);
  const drawing = icon(ICONS[key].path);
  drawing.classList.add('icon');
  button.append(drawing);
  button.addEventListener('click', onClick);
  return button;
}

// De icoonkiezer: een volledig scherm bovenop 'Potjes aanpassen'.
function renderIcons() {
  const pot = state.draft.find(p => p.id === state.picking);
  if (!pot) return;
  $('icon-groups').replaceChildren(...iconGroups().flatMap(({title, keys}) => {
    const grid = element('div');
    grid.className = 'icon-grid';
    grid.append(...keys.map(key => {
      const button = iconButton(key, ICONS[key].label, () => {
        pot.icon = key;
        $('icon-dialog').close();
        renderFields();
        [...$('pot-fields').children].find(li => li.dataset.id === pot.id)?.querySelector('.choose').focus();
      });
      button.title = ICONS[key].label;
      button.setAttribute('aria-pressed', String(potIcon(pot) === key));
      return button;
    }));
    return [element('h3', title), grid];
  }));
}

function openIcons(pot) {
  state.picking = pot.id;
  $('icon-title').textContent = pot.name.trim() ? `Icoon voor ${pot.name.trim()}` : 'Kies een icoon';
  renderIcons();
  $('icon-dialog').showModal();
  $('icon-groups').scrollTop = 0;
}

$('icon-back').addEventListener('click', () => $('icon-dialog').close());

// Zoeken verschijnt pas bij meer dan vijf potjes. Tijdens het zoeken kun je niet slepen.
function filterFields() {
  const search = $('pot-search');
  search.hidden = state.draft.length <= 5;
  if (search.hidden) search.value = '';
  let shown = 0;
  [...$('pot-fields').children].forEach((item, i) => {
    item.hidden = !matchesSearch(state.draft[i].name, search.value);
    if (!item.hidden) shown += 1;
  });
  $('pot-fields').classList.toggle('searching', search.value !== '');
  $('pot-none').hidden = shown > 0 || state.draft.length === 0;
}

const GRIP = 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01';

// Greep waarmee een rij versleept wordt; met de pijltjestoetsen kan het ook.
function dragHandle(pot, index) {
  const handle = element('button');
  handle.type = 'button';
  handle.className = 'handle';
  handle.setAttribute('aria-label', `${pot.name || 'Potje'} verplaatsen (slepen of pijltjestoetsen)`);
  const grip = icon(GRIP);
  grip.classList.add('icon');
  handle.append(grip);
  handle.addEventListener('pointerdown', startDrag);
  handle.addEventListener('keydown', event => {
    const delta = {ArrowUp: -1, ArrowDown: 1}[event.key];
    if (!delta) return;
    event.preventDefault();
    state.draft = moved(state.draft, index, delta);
    renderFields();
    const to = Math.min(Math.max(index + delta, 0), state.draft.length - 1);
    $('pot-fields').children[to].querySelector('.handle').focus();
  });
  return handle;
}

function startDrag(event) {
  if (event.button !== 0 || $('pot-fields').querySelector('.dragging')) return;
  event.preventDefault();
  const list = $('pot-fields');
  const item = event.currentTarget.closest('li');
  item.classList.add('dragging');
  let y = event.clientY;
  let frame;

  // De andere rijen schuiven rond de gesleepte rij, zodat die de aanraking niet verliest.
  const place = () => {
    const others = [...list.children].filter(li => li !== item);
    const index = dropIndex(others.map(li => { const box = li.getBoundingClientRect(); return box.top + box.height / 2; }), y);
    if (index === [...list.children].indexOf(item)) return;
    others.slice(0, index).forEach(li => list.insertBefore(li, item));
    others.slice(index).forEach(li => list.append(li));
  };
  // Aan de rand van de lijst scrolt ze mee, ook als de vinger stil blijft.
  const tick = () => {
    const box = list.getBoundingClientRect();
    if (y < box.top + 30) list.scrollTop -= 8;
    else if (y > box.bottom - 30) list.scrollTop += 8;
    place();
    frame = requestAnimationFrame(tick);
  };
  const move = e => { y = e.clientY; place(); };
  const drop = () => {
    cancelAnimationFrame(frame);
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', drop);
    removeEventListener('pointercancel', drop);
    const byId = new Map(state.draft.map(p => [p.id, p]));
    state.draft = [...list.children].map(li => byId.get(li.dataset.id));
    renderFields();
  };
  addEventListener('pointermove', move);
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  frame = requestAnimationFrame(tick);
}

function renderFields() {
  $('pot-fields').replaceChildren(...state.draft.map((pot, index) => {
    const name = field(pot, 'name', 'Naam van het potje');
    name.maxLength = 30;
    const choose = iconButton(potIcon(pot), `Icoon van ${pot.name || 'het potje'} kiezen`,
      () => openIcons(pot));
    choose.className = 'choose';
    choose.setAttribute('aria-haspopup', 'dialog');
    // Zonder eigen keuze volgt het icoon de naam (bv. Vakantie).
    name.addEventListener('input', () => choose.querySelector('path').setAttribute('d', ICONS[potIcon(pot)].path));
    const percent = field(pot, 'percent', 'Percentage');
    percent.className = 'percent';
    percent.inputMode = 'numeric';
    // Het vakje is zo breed als het getal dat erin staat.
    const fit = () => percent.style.setProperty('--digits', Math.max(1, percent.value.length));
    percent.addEventListener('input', fit);
    fit();
    const remove = element('button', '✕');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Potje ${pot.name} verwijderen`);
    remove.addEventListener('click', () => { state.draft.splice(index, 1); renderFields(); });
    const item = element('li');
    item.dataset.id = pot.id;
    item.append(dragHandle(pot, index), choose, name, percent, element('span', '%'), remove);
    return item;
  }));
  filterFields();
  showSum();
}

$('suggestion-refresh').addEventListener('click', e => {
  state.suggestionOrder = nextOrder(suggestions(state.draft, state.suggestionOrder));
  showSum();
  // Het pijltje draait één rondje; bij een nieuwe klik begint het opnieuw.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const icon = e.currentTarget.querySelector('.icon');
  icon.getAnimations().forEach(a => a.cancel());
  icon.animate([{rotate: '0deg'}, {rotate: '360deg'}], {duration: 600, easing: 'cubic-bezier(.3, .7, .3, 1)'});
});
$('pot-search').addEventListener('input', filterFields);
// Enter in het zoekveld mag de potjes niet bewaren.
$('pot-search').addEventListener('keydown', event => { if (event.key === 'Enter') event.preventDefault(); });
async function applyPots(rewriteAll) {
  const number = potsNumber;
  const pots = draftPots();
  if (potsError(pots)) return;
  const settings = replacePots(state.settings, pots);
  const parts = pots.map(({id, percent}) => ({id, percent}));
  const entries = rewriteAll ? state.entries : [];
  const stillOpen = () => number === potsNumber && $('pots-dialog').open;
  const buttons = ['pots-save', 'scope-new', 'scope-all', 'scope-yes', 'scope-no'].map($);
  buttons.forEach(b => { b.disabled = true; });
  $('pots-message').textContent = '';
  state.busy = true;
  render();
  let done = 0;
  try {
    // Vooraf de namen van nieuwe potjes vastleggen, zodat een halve herverdeling leesbaar blijft.
    if (entries.length > 0) {
      await store.putSettings(replacePots(state.settings, state.settings.pots,
        Object.fromEntries(pots.map(p => [p.id, p.name.trim()]))));
    }
    // Eerst de inkomsten, dan pas de potjes: mislukt het, dan komt bij opnieuw proberen dezelfde vraag terug.
    for (const entry of entries) {
      await store.put({...entry, parts});
      done += 1;
    }
    await store.putSettings(settings);
    if (stillOpen()) $('pots-dialog').close();
  } catch {
    const message = rewriteAll
      ? `Opslaan is niet gelukt: ${done} van ${entries.length} inkomsten zijn al opnieuw verdeeld. Probeer het opnieuw.`
      : 'Opslaan van de potjes is niet gelukt.';
    // Een halve herverdeling moet ook na het sluiten van het venster zichtbaar blijven.
    if (stillOpen()) $('pots-message').textContent = message;
    if (rewriteAll || !stillOpen()) $('save-failure').textContent = message;
  } finally {
    state.busy = false;
    render();
    if (number === potsNumber) buttons.forEach(b => { b.disabled = false; });
  }
}

$('edit-pots').addEventListener('click', () => {
  $('settings-dialog').close();
  potsNumber += 1;
  state.draft = state.settings.pots.map(p => ({...p, percent: String(p.percent)}));
  state.picking = null;
  $('pot-search').value = '';
  state.suggestionOrder = nextOrder([]);
  $('save-failure').textContent = '';
  ['pots-save', 'scope-new', 'scope-all', 'scope-yes', 'scope-no'].forEach(id => { $(id).disabled = false; });
  potsStep('edit');
  renderFields();
  $('pots-dialog').showModal();
});
$('pot-add').addEventListener('click', () => addPot('', 'name'));
$('pots-form').addEventListener('submit', event => {
  event.preventDefault();
  const pots = draftPots();
  const error = potsError(pots);
  if (error) $('pots-message').textContent = error;
  else if (sharesDiffer(state.settings.pots, pots) && state.entries.length > 0) potsStep('scope');
  else applyPots(false);
});
$('scope-new').addEventListener('click', () => applyPots(false));
$('scope-all').addEventListener('click', () => potsStep('confirm'));
$('scope-yes').addEventListener('click', () => applyPots(true));
$('scope-no').addEventListener('click', () => potsStep('scope'));
// Eén stap terug: van de bevestiging naar de vraag, van de vraag naar de potjes, en dan naar de instellingen.
$('pots-back').addEventListener('click', () => {
  if (!$('scope-confirm').hidden) potsStep('scope');
  else if (!$('scope').hidden) potsStep('edit');
  else {
    $('pots-dialog').close();
    $('settings-dialog').showModal();
  }
});

function onData({entries, expenses, settings, settingsBroken, ready, skipped}) {
  state.entries = entries;
  state.expenses = expenses;
  state.settings = settings;
  state.settingsBroken = settingsBroken;
  // Eenmaal betrouwbaar geladen blijft bewerken mogelijk, ook als een latere snapshot uit de cache komt.
  state.ready ||= ready;
  if (state.ready) {
    clearTimeout(slow);
    $('status').textContent = settingsBroken
      ? 'Je potjes kunnen niet gelezen worden. Zet een reservekopie terug.'
      : skipped > 0 ? `${skipped} boeking(en) kunnen niet gelezen worden en tellen niet mee.` : '';
  }
  render();
}

function disconnected() {
  clearTimeout(slow);
  state.ready = false;
  $('status').textContent = NO_CONNECTION;
  render();
}

$('status').textContent = 'Gegevens laden…';
const slow = setTimeout(() => { $('status').textContent = 'De gegevens zijn nog niet bereikbaar.'; }, SLOW_MS);
render();

try {
  const platform = window.claude ?? createLocal(localStorage);
  // Vraagt de browser om de gegevens niet zomaar op te ruimen.
  if (!window.claude) navigator.storage?.persist?.().catch(() => {});
  store = await connect(platform);
  if (!store) disconnected();
  else {
    store.watch(onData, disconnected);
    downloads = await platform.use('downloads');
    $('export').hidden = !downloads;
  }
} catch {
  disconnected();
}
