
// State
const state = {
  view: 'list', // 'list' or 'detail'
  activeSection: 'volunteers',
  activeId: null
};

// Elements
const contentArea = document.getElementById('content-area');
const navButtons = document.querySelectorAll('.main-nav button');
const body = document.body;

// Config
const sectionConfig = {
  volunteers: { key: 'volunteers', type: 'org_list', title: 'Volunteer Opportunities' },
  summer: { key: 'summer', type: 'org_list', title: 'Summer Programs' },
  stem: { key: 'stem', type: 'article_list', title: 'STEM Career Insights' },
  culture: { key: 'culture', type: 'article_list', title: 'Cultural Experiences' }
};

// Init
function init() {
  // Navigation Click
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const section = btn.dataset.section;
      // Switch to list view of that section
      window.location.hash = section;
    });
  });

  // Handle Hash Change (Router)
  window.addEventListener('hashchange', handleHashChange);

  // Initial Load
  handleHashChange();
}

function handleHashChange() {
  const hash = window.location.hash.slice(1) || 'volunteers';
  const parts = hash.split('/');

  const section = parts[0];
  const id = parts[1];

  if (sectionConfig[section]) {
    state.activeSection = section;
    state.activeId = id || null;
    state.view = id ? 'detail' : 'list';
    updateUI();
  } else {
    // Default fallback
    window.location.hash = 'volunteers';
  }
}

function updateUI() {
  // Update Nav State
  navButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.section === state.activeSection);
  });
  body.setAttribute('data-active', state.activeSection);

  // Render
  if (state.view === 'list') {
    renderList(state.activeSection);
  } else {
    renderDetail(state.activeSection, state.activeId);
  }

  window.scrollTo(0, 0);
}

// --- Renderers ---

function renderList(sectionId) {
  const config = sectionConfig[sectionId];
  const data = window.PATHWAYS_DATA ? window.PATHWAYS_DATA[config.key] : [];

  if (!data || data.length === 0) {
    contentArea.innerHTML = '<div class="error">No content found.</div>';
    return;
  }

  let html = `<h2 class="section-title fade-in">${config.title}</h2>`;

  if (config.type === 'org_list') {
    html += `<div class="grid-container ${sectionId} fade-in">` +
      data.map(item => renderOrgCard(sectionId, item)).join('') +
      `</div>`;
  } else if (config.type === 'article_list') {
    html += `<div class="qa-container ${sectionId} fade-in">` +
      data.map(item => renderArticleCard(sectionId, item)).join('') +
      `</div>`;
  }

  contentArea.innerHTML = html;
}

function renderOrgCard(sectionId, item) {
  // Card now links to detail view
  return `
    <article class="card clickable" onclick="window.location.hash='${sectionId}/${item.id}'">
      <h3>${item.name}</h3>
      <div class="meta">
        <span>📍 ${item.location}</span>
      </div>
      <p class="description">${item.description}</p>
      <button class="btn-link">View Opportunities</button> 
    </article>
  `;
}

function renderArticleCard(sectionId, item) {
  return `
    <article class="qa-card clickable" onclick="window.location.hash='${sectionId}/${item.id}'">
      <div class="meta-tag">${item.category || 'Topic'}</div>
      <h3 class="qa-question">${item.question}</h3>
      <div class="qa-preview">Click to read full article...</div>
      <div class="qa-fun-fact-preview">
        <strong>💡 Fun Fact:</strong> ${item.fun_fact}
      </div>
    </article>
  `;
}

function renderDetail(sectionId, itemId) {
  const config = sectionConfig[sectionId];
  const data = window.PATHWAYS_DATA[config.key];
  const item = data.find(i => i.id === itemId);

  if (!item) {
    contentArea.innerHTML = '<div class="error">Item not found.</div>';
    return;
  }

  let html = `
    <button class="btn-back" onclick="window.location.hash='${sectionId}'">← Back to List</button>
    <div class="detail-view fade-in">
  `;

  if (config.type === 'org_list') {
    // Org Detail
    html += `
      <div class="detail-header">
        <h1>${item.name}</h1>
        <p class="location">📍 ${item.location}</p>
        <p class="detail-desc">${item.description}</p>
        <a href="${item.website}" target="_blank" class="btn-external">Visit Official Website</a>
      </div>
      
      <h3 class="subsection-title">Available Opportunities</h3>
      <div class="opportunities-list">
        ${item.opportunities.map(opp => `
          <div class="opportunity-item">
            <h4>${opp.title}</h4>
            <div class="opp-meta">
              <span>📅 Dates: ${opp.dates}</span>
              <span>⏰ Deadline: ${opp.deadline}</span>
              <span>👥 Acceptance: ${opp.acceptance_rate}</span>
              <span>🎓 Eligibility: ${opp.eligibility}</span>
            </div>
            <div class="opp-signup-details">
              ${opp.hours_required ? `<div class="signup-item"><strong>⏱️ Hours Required:</strong> ${opp.hours_required}</div>` : ''}
              ${opp.duration ? `<div class="signup-item"><strong>⏱️ Duration:</strong> ${opp.duration}</div>` : ''}
              ${opp.commitment ? `<div class="signup-item"><strong>📋 Commitment:</strong> ${opp.commitment}</div>` : ''}
              ${opp.cost ? `<div class="signup-item"><strong>💰 Cost:</strong> ${opp.cost}</div>` : ''}
              <div class="signup-item"><strong>📝 How to Apply:</strong> ${opp.how_to_apply}</div>
              <div class="signup-item"><strong>✅ Requirements:</strong> ${opp.requirements}</div>
            </div>
            <p class="opp-details">${opp.details}</p>
          </div>
        `).join('')}
      </div>
    `;
  } else {
    // Article Detail (Markdown-ish)
    html += `
      <article class="long-form-article">
        <span class="category-badge">${item.category}</span>
        <h1>${item.question}</h1>
        <div class="article-content">
          ${parseMarkdown(item.content)}
        </div>
        <div class="fun-fact-box">
          <h3>💡 Did You Know?</h3>
          <p>${item.fun_fact}</p>
        </div>
      </article>
    `;
  }

  html += `</div>`;
  contentArea.innerHTML = html;
}

// Helper: Basic Markdown Parser
function parseMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\* (.*$)/gim, '<li>$1</li>')
    .replace(/\n\n/g, '<br><br>');
}

init();
