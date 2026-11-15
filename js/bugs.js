(() => {
  const search = document.getElementById('bug-search');
  const status = document.getElementById('bug-status');
  const rows = Array.from(document.querySelectorAll('#bug-rows tr'));
  const table = document.querySelector('.bugs-table-wrap');
  const empty = document.getElementById('bugs-empty');
  const pagination = document.getElementById('bugs-pagination');
  const count = document.getElementById('bugs-count');
  const buttons = document.querySelector('.bugs-page-buttons');
  const pageLabel = document.getElementById('bugs-page');
  const previous = document.getElementById('bugs-prev');
  const next = document.getElementById('bugs-next');
  const summary = document.getElementById('bugs-status-summary');
  const summaryTotal = document.getElementById('bugs-status-total');
  const summaryBar = document.getElementById('bugs-status-bar');
  const pageSize = 15;
  let page = 1;

  if (!search || !status || !rows.length) return;

  const statuses = ['fixed', 'confirmed', 'pending'];
  const totals = Object.fromEntries(statuses.map((name) => [
    name, rows.filter((row) => row.dataset.status === name).length,
  ]));
  const counted = statuses.reduce((sum, name) => sum + totals[name], 0);
  summaryTotal.textContent = counted;
  summaryBar.setAttribute('aria-label', statuses.map((name) => `${totals[name]} ${name}`).join(', '));
  statuses.forEach((name) => {
    document.getElementById(`bugs-${name}-count`).textContent = totals[name];
    if (!totals[name]) return;
    const segment = document.createElement('span');
    segment.className = `bugs-status-key--${name}`;
    segment.style.flex = `${totals[name]} 1 0`;
    summaryBar.appendChild(segment);
  });
  summary.hidden = false;

  function render() {
    const query = search.value.trim().toLowerCase();
    const selectedStatus = status.value;
    const matches = rows.filter((row) => {
      return (selectedStatus === 'all' || row.dataset.status === selectedStatus)
        && row.textContent.toLowerCase().includes(query);
    });
    const totalPages = Math.ceil(matches.length / pageSize);
    page = Math.min(page, Math.max(totalPages, 1));
    const visible = new Set(matches.slice((page - 1) * pageSize, page * pageSize));

    rows.forEach((row) => { row.hidden = !visible.has(row); });
    table.hidden = matches.length === 0;
    empty.hidden = matches.length !== 0;
    pagination.hidden = false;
    count.textContent = matches.length
      ? `Showing ${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, matches.length)} of ${matches.length} reports`
      : 'Showing 0 reports';
    buttons.hidden = totalPages <= 1;
    pageLabel.textContent = `Page ${page} of ${totalPages}`;
    previous.disabled = page === 1;
    next.disabled = page === totalPages;
  }

  search.addEventListener('input', () => { page = 1; render(); });
  status.addEventListener('change', () => { page = 1; render(); });
  previous.addEventListener('click', () => { page -= 1; render(); });
  next.addEventListener('click', () => { page += 1; render(); });
  render();
})();
