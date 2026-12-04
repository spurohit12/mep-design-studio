// ═══════════════════════════════════════════════════════════════════════════
// LHS Folders Panel — left-hand-side folders to organize saved items/tools.
// Self-contained, no build step, no external dependencies.
// Data persists to localStorage under MEP_LHS_FOLDERS so it survives reloads.
// ═══════════════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  var LS_KEY = 'MEP_LHS_FOLDERS';
  var LHS_W = '210px';                       // panel width when open
  var state = { folders: [], hidden: false };

  function uid(p) {
    return (p || 'id') + '_' + Date.now().toString(36) +
      Math.floor(Math.random() * 1e6).toString(36);
  }

  function load() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && Array.isArray(d.folders)) state = d;
      }
    } catch (e) { /* corrupt/empty — fall through to seed */ }
    if (!state || !Array.isArray(state.folders)) state = { folders: [], hidden: false };
    if (!state.folders.length) {
      // Starter folders so the panel is never blank on first open.
      state.folders = [
        { id: uid('fld'), name: 'My Tools', open: true, items: [] },
        { id: uid('fld'), name: 'Favorites', open: true, items: [] }
      ];
    }
  }

  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); }
    catch (e) { /* quota — ignore */ }
  }

  function find(id) {
    for (var i = 0; i < state.folders.length; i++) {
      if (state.folders[i].id === id) return state.folders[i];
    }
    return null;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function render() {
    var list = document.getElementById('lhsFoldersList');
    if (!list) return;
    if (!state.folders.length) {
      list.innerHTML = '<div class="lhs-empty">No folders yet.<br>' +
        'Click <b>＋ New</b> above to add one.</div>';
      return;
    }
    var html = '';
    state.folders.forEach(function (f) {
      html += '<div class="lhs-fld" data-fid="' + f.id + '">';
      html += '<div class="lhs-fld-hdr" onclick="lhsToggleFolder(\'' + f.id + '\')">';
      html += '<span class="cor">' + (f.open ? '▾' : '▸') + '</span>';
      html += '<span class="nm" title="' + esc(f.name) + '">' + esc(f.name) + '</span>';
      html += '<span class="cnt">' + f.items.length + '</span>';
      html += '<button class="lhs-mini-btn" title="Rename folder" ' +
        'onclick="event.stopPropagation();lhsRenameFolder(\'' + f.id + '\')">✎</button>';
      html += '<button class="lhs-mini-btn" title="Delete folder" ' +
        'onclick="event.stopPropagation();lhsDeleteFolder(\'' + f.id + '\')">🗑</button>';
      html += '</div>';
      if (f.open) {
        html += '<div class="lhs-fld-body">';
        if (!f.items.length) {
          html += '<div class="lhs-itm-empty">Empty — add an item below</div>';
        } else {
          f.items.forEach(function (it) {
            html += '<div class="lhs-itm">';
            html += '<span class="ico">📄</span>';
            html += '<span class="lbl" title="' + esc(it.label) + '">' + esc(it.label) + '</span>';
            html += '<button class="lhs-mini-btn" title="Rename" ' +
              'onclick="lhsRenameItem(\'' + f.id + '\',\'' + it.id + '\')">✎</button>';
            html += '<button class="lhs-mini-btn" title="Remove" ' +
              'onclick="lhsDeleteItem(\'' + f.id + '\',\'' + it.id + '\')">✕</button>';
            html += '</div>';
          });
        }
        html += '<button class="lhs-add-itm" onclick="lhsAddItem(\'' + f.id + '\')">＋ Add item</button>';
        html += '</div>';
      }
      html += '</div>';
    });
    list.innerHTML = html;
  }

  function applyHidden() {
    var grid = document.getElementById('mainGrid');
    var pnl = document.getElementById('lhsFoldersPanel');
    var fab = document.getElementById('lhsShowFab');
    if (state.hidden) {
      if (grid) grid.style.gridTemplateColumns = '0 1fr 7px 280px';
      if (pnl) pnl.style.display = 'none';
      if (fab) fab.style.display = 'block';
    } else {
      if (grid) grid.style.gridTemplateColumns = LHS_W + ' 1fr 7px 280px';
      if (pnl) pnl.style.display = 'flex';
      if (fab) fab.style.display = 'none';
    }
  }

  // ── Public actions (wired from inline onclick handlers) ───────────────────
  window.lhsAddFolder = function () {
    var name = window.prompt('New folder name:', 'New Folder');
    if (name === null) return;
    state.folders.push({ id: uid('fld'), name: (name.trim() || 'New Folder'), open: true, items: [] });
    save(); render();
  };

  window.lhsRenameFolder = function (id) {
    var f = find(id); if (!f) return;
    var name = window.prompt('Rename folder:', f.name);
    if (name === null) return;
    f.name = name.trim() || f.name;
    save(); render();
  };

  window.lhsDeleteFolder = function (id) {
    var f = find(id); if (!f) return;
    if (!window.confirm('Delete folder "' + f.name + '" and its ' + f.items.length + ' item(s)?')) return;
    state.folders = state.folders.filter(function (x) { return x.id !== id; });
    save(); render();
  };

  window.lhsToggleFolder = function (id) {
    var f = find(id); if (!f) return;
    f.open = !f.open; save(); render();
  };

  window.lhsAddItem = function (fid) {
    var f = find(fid); if (!f) return;
    var label = window.prompt('Item name:', '');
    if (label === null) return;
    label = label.trim(); if (!label) return;
    f.items.push({ id: uid('itm'), label: label });
    f.open = true; save(); render();
  };

  window.lhsRenameItem = function (fid, iid) {
    var f = find(fid); if (!f) return;
    var it = null;
    for (var i = 0; i < f.items.length; i++) { if (f.items[i].id === iid) { it = f.items[i]; break; } }
    if (!it) return;
    var label = window.prompt('Rename item:', it.label);
    if (label === null) return;
    it.label = label.trim() || it.label;
    save(); render();
  };

  window.lhsDeleteItem = function (fid, iid) {
    var f = find(fid); if (!f) return;
    f.items = f.items.filter(function (x) { return x.id !== iid; });
    save(); render();
  };

  window.lhsTogglePanel = function () {
    state.hidden = !state.hidden;
    applyHidden(); save();
  };

  function init() {
    load();
    render();
    applyHidden();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
