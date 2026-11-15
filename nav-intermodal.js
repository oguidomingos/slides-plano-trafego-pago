/* Slides Navigation + Contenteditable System */
(function() {
  const SLIDES = [
    'slide-int-01-capa.html',
    'slide-int-02-contexto-objetivos.html',
    'slide-int-03-estrategia-topo.html',
    'slide-int-04-consideracao.html',
    'slide-int-05-fundo-ativacao.html',
    'slide-int-06-orcamento-angulos.html',
    'slide-int-07-metricas-conclusao.html',
    'slide-int-08-relatorio-ctr.html',
    'slide-int-09-funil-estimativa.html'
  ];

  const current = location.pathname.split('/').pop();
  const idx = SLIDES.indexOf(current);
  const STORAGE_KEY = 'slide-editor-intermodal:v2:' + current;
  const DOCK_COLLAPSED_KEY = 'slide-editor:global:dock-collapsed';
  const EDITABLE_SELECTOR = '.slide [contenteditable="true"]';

  function createNav() {
    const nav = document.createElement('div');
    nav.className = 'slide-nav';

    if (idx > 0) {
      const prev = document.createElement('a');
      prev.href = SLIDES[idx - 1];
      prev.className = 'slide-nav-btn prev';
      prev.innerHTML = '&#8592;';
      prev.title = 'Slide anterior';
      nav.appendChild(prev);
    }

    const counter = document.createElement('span');
    counter.className = 'slide-nav-counter';
    counter.textContent = (idx + 1) + ' / ' + SLIDES.length;
    nav.appendChild(counter);

    if (idx < SLIDES.length - 1) {
      const next = document.createElement('a');
      next.href = SLIDES[idx + 1];
      next.className = 'slide-nav-btn next';
      next.innerHTML = '&#8594;';
      next.title = 'Próximo slide';
      nav.appendChild(next);
    }

    document.body.appendChild(nav);
  }

  function makeEditable() {
    const tags = ['h1', 'h2', 'h3', 'h4', 'h5', 'p', 'span', 'li', 'td', 'th', 'div'];
    const selectors = tags.map(function(t) {
      return '.slide ' + t + ':not(.slide-nav-btn):not(.slide-nav-counter):not(.slide-nav):not(.editor-dock):not(.editor-dock *)';
    }).join(', ');

    document.querySelectorAll(selectors).forEach(function(el) {
      if (el.children.length <= 2) {
        el.setAttribute('contenteditable', 'true');
      }
    });
  }

  function getEditableElements() {
    return Array.from(document.querySelectorAll(EDITABLE_SELECTOR));
  }

  function saveSlideState() {
    const state = getEditableElements().map(function(el) {
      return {
        html: el.innerHTML,
        style: el.getAttribute('style') || ''
      };
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function loadSlideState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    try {
      const state = JSON.parse(raw);
      const elements = getEditableElements();
      const total = Math.min(state.length, elements.length);
      for (let i = 0; i < total; i += 1) {
        if (typeof state[i].html === 'string') {
          elements[i].innerHTML = state[i].html;
        }
        if (typeof state[i].style === 'string') {
          if (state[i].style) {
            elements[i].setAttribute('style', state[i].style);
          } else {
            elements[i].removeAttribute('style');
          }
        }
      }
    } catch (e) {
      console.warn('Falha ao carregar estado salvo do slide.', e);
    }
  }

  function getValidSelection() {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;

    const range = sel.getRangeAt(0);
    const startEl = range.startContainer.nodeType === Node.TEXT_NODE ? range.startContainer.parentElement : range.startContainer;
    const endEl = range.endContainer.nodeType === Node.TEXT_NODE ? range.endContainer.parentElement : range.endContainer;
    if (!startEl || !endEl) return null;
    if (!startEl.closest('[contenteditable="true"]') || !endEl.closest('[contenteditable="true"]')) return null;

    return { sel: sel, range: range };
  }

  function wrapSelectionWithStyle(styleProp, value) {
    const valid = getValidSelection();
    if (!valid) return;

    const sel = valid.sel;
    const range = valid.range;
    const span = document.createElement('span');
    span.style[styleProp] = value;

    try {
      const fragment = range.extractContents();
      span.appendChild(fragment);
      range.insertNode(span);
      sel.removeAllRanges();
      const newRange = document.createRange();
      newRange.selectNodeContents(span);
      sel.addRange(newRange);
    } catch (err) {
      document.execCommand('styleWithCSS', false, true);
      if (styleProp === 'color') {
        document.execCommand('foreColor', false, value);
      } else if (styleProp === 'fontSize') {
        document.execCommand('fontSize', false, '4');
      }
    }
  }

  function showSavedFeedback(btn) {
    const original = btn.textContent;
    btn.textContent = 'Saved';
    btn.classList.add('saved');
    setTimeout(function() {
      btn.textContent = original;
      btn.classList.remove('saved');
    }, 1200);
  }

  function createEditorDock() {
    const dock = document.createElement('div');
    dock.className = 'editor-dock';
    dock.innerHTML = [
      '<button type="button" id="editorToggle" class="editor-toggle" title="Abrir/fechar editor">☰</button>',
      '<div class="editor-tools">',
      '<span class="editor-label">Editor</span>',
      '<select id="editorFontFamily" title="Fonte">',
      '<option value="Inter, sans-serif">Inter</option>',
      '<option value="Arial, sans-serif">Arial</option>',
      '<option value="Georgia, serif">Georgia</option>',
      '<option value="Tahoma, sans-serif">Tahoma</option>',
      '</select>',
      '<select id="editorFontSize" title="Tamanho">',
      '<option value="14px">14</option>',
      '<option value="16px">16</option>',
      '<option value="18px" selected>18</option>',
      '<option value="20px">20</option>',
      '<option value="24px">24</option>',
      '<option value="28px">28</option>',
      '<option value="32px">32</option>',
      '<option value="40px">40</option>',
      '</select>',
      '<input id="editorColor" type="color" value="#1e293b" title="Cor" />',
      '<button type="button" id="editorBold" title="Negrito"><strong>B</strong></button>',
      '<button type="button" id="editorItalic" title="Itálico"><em>I</em></button>',
      '<button type="button" id="editorSave" class="save-btn" title="Salvar alterações">Save</button>',
      '</div>'
    ].join('');

    document.body.appendChild(dock);

    const toggle = dock.querySelector('#editorToggle');
    const fontFamily = dock.querySelector('#editorFontFamily');
    const fontSize = dock.querySelector('#editorFontSize');
    const color = dock.querySelector('#editorColor');
    const bold = dock.querySelector('#editorBold');
    const italic = dock.querySelector('#editorItalic');
    const save = dock.querySelector('#editorSave');

    function setDockCollapsed(collapsed) {
      dock.classList.toggle('collapsed', collapsed);
      localStorage.setItem(DOCK_COLLAPSED_KEY, collapsed ? '1' : '0');
    }

    setDockCollapsed(localStorage.getItem(DOCK_COLLAPSED_KEY) === '1');

    toggle.addEventListener('click', function() {
      setDockCollapsed(!dock.classList.contains('collapsed'));
    });

    fontFamily.addEventListener('change', function() {
      wrapSelectionWithStyle('fontFamily', this.value);
    });

    fontSize.addEventListener('change', function() {
      wrapSelectionWithStyle('fontSize', this.value);
    });

    color.addEventListener('input', function() {
      wrapSelectionWithStyle('color', this.value);
    });

    bold.addEventListener('click', function() {
      document.execCommand('bold', false, null);
    });

    italic.addEventListener('click', function() {
      document.execCommand('italic', false, null);
    });

    save.addEventListener('click', function() {
      saveSlideState();
      showSavedFeedback(save);
    });

    document.addEventListener('keydown', function(e) {
      const isSave = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's';
      if (isSave) {
        e.preventDefault();
        saveSlideState();
        showSavedFeedback(save);
      }
    });
  }

  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .slide-nav {
        position: fixed;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: center;
        gap: 16px;
        background: rgba(30, 58, 95, 0.92);
        backdrop-filter: blur(12px);
        padding: 12px 24px;
        border-radius: 40px;
        box-shadow: 0 8px 32px rgba(0,0,0,0.2);
        z-index: 9999;
      }
      .slide-nav-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: rgba(255,255,255,0.15);
        color: white;
        text-decoration: none;
        font-size: 22px;
        transition: background 0.2s, transform 0.15s;
      }
      .slide-nav-btn:hover {
        background: rgba(255,255,255,0.3);
        transform: scale(1.08);
      }
      .slide-nav-counter {
        color: rgba(255,255,255,0.85);
        font-size: 15px;
        font-weight: 500;
        min-width: 60px;
        text-align: center;
        font-family: 'Inter', sans-serif;
      }
      .editor-dock {
        position: fixed;
        top: 14px;
        right: 14px;
        z-index: 10001;
        display: flex;
        align-items: center;
        gap: 8px;
        background: rgba(15, 23, 42, 0.95);
        color: #fff;
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 12px;
        padding: 8px 10px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.25);
      }
      .editor-tools {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .editor-dock.collapsed .editor-tools {
        display: none;
      }
      .editor-dock.collapsed {
        padding: 8px;
      }
      .editor-toggle {
        width: 32px;
        min-width: 32px;
        font-size: 16px;
        font-weight: 700;
      }
      .editor-label {
        font-size: 12px;
        font-weight: 600;
        color: rgba(255,255,255,0.85);
        margin-right: 2px;
      }
      .editor-tools select,
      .editor-tools button,
      .editor-tools input[type="color"],
      .editor-toggle {
        height: 30px;
        border-radius: 7px;
        border: 1px solid rgba(255,255,255,0.2);
        background: rgba(255,255,255,0.08);
        color: #fff;
        font-size: 12px;
      }
      .editor-tools select {
        padding: 0 8px;
      }
      .editor-tools option {
        color: #0f172a;
      }
      .editor-tools button,
      .editor-toggle {
        cursor: pointer;
        min-width: 30px;
        padding: 0 8px;
      }
      .editor-tools input[type="color"] {
        width: 34px;
        padding: 0;
        cursor: pointer;
      }
      .editor-tools .save-btn {
        background: #10b981;
        border-color: #10b981;
        font-weight: 700;
        min-width: 58px;
      }
      .editor-tools .save-btn.saved {
        background: #22c55e;
        border-color: #22c55e;
      }
      @media (max-width: 900px) {
        .editor-dock {
          top: auto;
          right: 10px;
          left: 10px;
          bottom: 78px;
          overflow-x: auto;
          justify-content: flex-start;
          white-space: nowrap;
        }
      }
      @media (max-width: 640px) {
        .slide-nav { padding: 10px 18px; gap: 10px; }
        .slide-nav-btn { width: 38px; height: 38px; font-size: 18px; }
      }
    `;
    document.head.appendChild(style);
  }

  function init() {
    if (idx === -1) return;
    injectStyles();
    createNav();
    makeEditable();
    loadSlideState();
    createEditorDock();
  }

  document.addEventListener('keydown', function(e) {
    if (e.target.isContentEditable) return;
    if (e.key === 'ArrowRight' && idx < SLIDES.length - 1) {
      location.href = SLIDES[idx + 1];
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      location.href = SLIDES[idx - 1];
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
