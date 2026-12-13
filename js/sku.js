// Adding, listing, and deleting SKUs (both the setup-screen tag list and the
// live tracker table row that mirrors it once counting has started).
import { state } from './state.js';
import { dom } from './dom.js';
import { createTrackingEntry, captureUndoState } from './session.js';
import { saveState } from './storage.js';
import { appendTrackerRow, renderTable } from './tracker.js';
import { showError } from './main.js';

// A SKU can be any mix of letters and numbers, any length. Letters are
// stored in capitals so "ab12" and "AB12" count as the same SKU.
export function normalizeSku(val) {
  return String(val == null ? '' : val).trim().toUpperCase();
}

export function isValidSku(val) {
  return /^[A-Z0-9]+$/.test(val);
}

export function addSkuToList(rawVal) {
  const val = normalizeSku(rawVal);
  if (isValidSku(val)) {
    if (!state.skus.includes(val)) {
      state.skus.push(val);
      state.trackingData[val] = createTrackingEntry();
      renderSkuTags();
      if (state.currentSection === 'tracking-section') {
        appendTrackerRow(val);
      }
      saveState();
    }
    return true;
  } else {
    showError('error-message-2', 'Please enter a SKU using only letters and numbers.');
    return false;
  }
}

export function renderSkuTags() {
  if (state.skus.length === 0) {
    dom.skuTags.innerHTML = '';
  } else {
    dom.skuTags.innerHTML = state.skus.map(s => `<span class="sku-tag-badge">${s}<span class="sku-tag-delete" data-sku="${s}" title="Delete SKU">&times;</span></span>`).join('');
    dom.skuTags.querySelectorAll('.sku-tag-delete').forEach(el => {
      el.addEventListener('click', (e) => {
        deleteSku(e.target.getAttribute('data-sku'));
      });
    });
  }
}

export function deleteSku(skuToDelete) {
  if (confirm(`Are you sure you want to delete SKU ${skuToDelete}?`)) {
    captureUndoState(`Deleted SKU ${skuToDelete}`);
    state.skus = state.skus.filter(s => s !== skuToDelete);
    delete state.trackingData[skuToDelete];
    renderSkuTags();
    if (state.currentSection === 'tracking-section') renderTable();
    saveState();
  }
}
