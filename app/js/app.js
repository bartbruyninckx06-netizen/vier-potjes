import {POTS, parseAmount, totals, isValidDate, todayISO, shiftMonth, entriesIn, formatEuro} from './calc.js';
import {connect, toBackup, fromBackup} from './store.js';

const $ = id => document.getElementById(id);
const NO_CONNECTION = 'Open deze pagina via claude.ai en log in.';
const SLOW_MS = 10000;

const state = {entries: [], ready: false, month: todayISO().slice(0, 7), editing: null, pending: null};
let store = null;
let downloads = null;

const monthName = new Intl.DateTimeFormat('nl-BE', {month: 'long', year: 'numeric'});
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
  potsNode.replaceChildren(...POTS.map(pot => {
    const name = element('span', pot.name);
    name.append(element('small', `${pot.percent}%`));
    const item = element('li');
    item.append(name, element('strong', amount(sum.pots[pot.id])));
    return item;
  }));
}

function render() {
  $('month').textContent = monthName.format(asDate(`${state.month}-01`));
  const inMonth = entriesIn(state.entries, state.month);
  renderTotals(inMonth, $('income'), $('pots'));
  const year = state.month.slice(0, 4);
  $('year-title').textContent = `Totaal ${year}`;
  renderTotals(entriesIn(state.entries, year), $('year-income'), $('year-pots'));

  $('entries').replaceChildren(...inMonth.map(entry => {
    const button = element('button');
    button.type = 'button';
    button.disabled = !state.ready;
    button.append(element('span', dayName.format(asDate(entry.date))),
      element('span', entry.description), element('strong', formatEuro(entry.cents)));
    button.addEventListener('click', () => openForm(entry));
    const item = element('li');
    item.append(button);
    return item;
  }));
  $('empty').hidden = !state.ready || inMonth.length > 0;
  $('add').disabled = $('import').disabled = !state.ready;
  $('export').disabled = !state.ready;
}

// Elk geopend formulier krijgt een nummer, zodat een trage bewaaractie weet of haar formulier er nog is.
let formNumber = 0;

function openForm(entry) {
  formNumber += 1;
  $('save-failure').textContent = '';
  state.editing = entry;
  $('form-title').textContent = entry ? 'Inkomst wijzigen' : 'Inkomst toevoegen';
  $('amount').value = entry ? (entry.cents / 100).toFixed(2).replace('.', ',') : '';
  $('date').value = entry ? entry.date : todayISO();
  $('description').value = entry ? entry.description : '';
  $('form-error').textContent = '';
  $('delete').hidden = !entry;
  $('confirm-delete').hidden = true;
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
  const entry = {id: state.editing?.id ?? crypto.randomUUID(), cents, date, description: $('description').value.trim()};
  // Een tweede tik tijdens het bewaren mag geen tweede inkomst maken.
  state.editing = entry;
  if (await write(() => store.put(entry), 'Bewaren is niet gelukt.')) {
    state.month = date.slice(0, 7);
    $('form-dialog').close();
    render();
  }
});

$('delete').addEventListener('click', () => { $('confirm-delete').hidden = false; $('delete').hidden = true; });
$('delete-no').addEventListener('click', () => { $('confirm-delete').hidden = true; $('delete').hidden = false; });
$('delete-yes').addEventListener('click', async () => {
  if (await write(() => store.remove(state.editing.id), 'Verwijderen is niet gelukt.')) $('form-dialog').close();
});
$('cancel').addEventListener('click', () => $('form-dialog').close());
$('add').addEventListener('click', () => openForm(null));
$('prev').addEventListener('click', () => { state.month = shiftMonth(state.month, -1); render(); });
$('next').addEventListener('click', () => { state.month = shiftMonth(state.month, 1); render(); });

$('export').addEventListener('click', async () => {
  try {
    await downloads.save({filename: `vier-potjes-${todayISO()}.json`, data: toBackup(state.entries)});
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
  $('import-question').textContent = `${state.pending.length} inkomsten terugzetten? Bestaande inkomsten blijven staan.`;
  $('import-dialog').showModal();
});
$('import-no').addEventListener('click', () => $('import-dialog').close());
$('import-yes').addEventListener('click', async () => {
  $('import-dialog').close();
  let done = 0;
  try {
    $('backup-message').textContent = 'Bezig met terugzetten…';
    for (const entry of state.pending) {
      await store.put(entry);
      done += 1;
    }
    $('backup-message').textContent = `${done} inkomsten teruggezet.`;
  } catch {
    $('backup-message').textContent = `Terugzetten is niet gelukt na ${done} van ${state.pending.length} inkomsten. Probeer het opnieuw.`;
  }
});

function onData({entries, ready, skipped}) {
  state.entries = entries;
  // Eenmaal betrouwbaar geladen blijft bewerken mogelijk, ook als een latere snapshot uit de cache komt.
  state.ready ||= ready;
  if (state.ready) {
    clearTimeout(slow);
    $('status').textContent = skipped > 0 ? `${skipped} inkomst(en) kunnen niet gelezen worden en tellen niet mee.` : '';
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
  store = window.claude ? await connect(window.claude) : null;
  if (!store) disconnected();
  else {
    store.watch(onData, disconnected);
    downloads = await window.claude.use('downloads');
    $('export').hidden = !downloads;
  }
} catch {
  disconnected();
}
