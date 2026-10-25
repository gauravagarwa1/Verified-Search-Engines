const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const input = $("#searchInput");
const resultList = $("#resultList");
const emptyState = $("#emptyState");
const resultCount = $("#resultCount");
const resultsHeading = $("#resultsHeading");
const resultsSub = $("#resultsSub");
const categoryFilter = $("#categoryFilter");
const countryFilter = $("#countryFilter");
const sortFilter = $("#sortFilter");
let currentResults = [];
let currentView = "search";
let savedSources = [];
let historyItems = [];
let searchController;
let searchSequence = 0;
let inputDebounce;
let activityQueue = Promise.resolve();
const getSaved = () => savedSources;
const getHistory = () => historyItems;
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function refreshActivity(){
  const response = await fetch("/api/activity");
  if(!response.ok) throw new Error("Could not load account activity.");
  const activity = await response.json();
  savedSources = activity.saved;
  historyItems = activity.history;
  updateCounts();
}
function saveActivity(action, data){
  const operation = activityQueue.then(async () => {
    const response = await fetch("/api/activity", {
      method: "POST",
      headers: {
        "Content-Type":"application/json",
        "X-CSRF-Token":document.querySelector('meta[name="csrf-token"]').content
      },
      body: JSON.stringify({action, ...data})
    });
    if(!response.ok) throw new Error("Could not save account activity.");
    const activity = await response.json();
    savedSources = activity.saved;
    historyItems = activity.history;
    updateCounts();
  });
  activityQueue = operation.catch(() => {});
  return operation;
}
function logoLetters(title){ return title.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase(); }
function logoColor(country){ if(country==="India") return ""; if(country==="United States"||country==="Canada") return "blue"; if(country==="United Kingdom"||country==="Australia") return "orange"; return "green"; }
function updateCounts(){
  $("#savedCount").textContent = getSaved().length;
  $("#historyCount").textContent = getHistory().length;
  renderRecent();
}
function renderRecent(){
  const hist = getHistory().slice(0,4);
  $("#recentList").innerHTML = hist.length ? hist.map(q=>`<div class="recent-item" data-recent="${esc(q)}">${esc(q)}<span>↗</span></div>`).join("") : '<p class="muted">Your searches will appear here.</p>';
}
function addHistory(q){
  if(!q.trim()) return;
  saveActivity("record_search", {query:q.trim()}).catch(() => {
    resultList.innerHTML = '<div class="directory-note"><span>!</span><p>Could not save this search to your account.</p></div>';
  });
}
function renderResults(results){
  currentResults = results;
  resultList.innerHTML = "";
  emptyState.classList.toggle("hidden", results.length > 0);
  resultList.classList.toggle("hidden", results.length === 0);
  resultCount.textContent = `${results.length} ${results.length===1?"source":"sources"} found`;
  results.forEach((r, i) => {
    const saved = getSaved().some(x=>x.id===r.id);
    const div = document.createElement("article");
    div.className = "result-card";
    div.style.animationDelay = `${Math.min(i*25,200)}ms`;
    div.innerHTML = `
      <div class="source-logo ${logoColor(r.country)}">${esc(logoLetters(r.title))}</div>
      <div class="result-body">
        <div class="result-title-row"><h3 class="result-title"><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a></h3>
        <button class="save-btn ${saved?'saved':''}" data-save="${esc(r.id)}" title="${saved?'Remove saved source':'Save source'}" aria-label="Save source">${saved?'★':'☆'}</button></div>
        <p class="result-desc">${esc(r.description)}</p>
        <div class="metadata"><span class="official-pill">✓ ${esc(r.status || "Curated directory")}</span><span class="meta-pill">${esc(r.country)}</span><span class="meta-pill">${esc(r.category)}</span></div>
        <div class="domain-line">↗ <strong>${esc(r.domain)}</strong><span>· direct official portal link</span></div>
        <div class="result-footer"><span class="publisher">${esc(r.publisher)}</span><a class="visit-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Visit official website <span>↗</span></a></div>
      </div>`;
    resultList.appendChild(div);
  });
}
async function search(q = input.value, options = {}){
  currentView = "search";
  const query = (q || "").trim();
  if(input.value !== query) input.value = query;
  $("#crumbTitle").textContent = "Source search";
  resultsHeading.textContent = query ? `Results for “${query}”` : "Popular official sources";
  resultsSub.textContent = query
    ? `Matched against the curated directory${categoryFilter.value === "All" ? "" : ` in ${categoryFilter.value}`}.`
    : "Browse the curated directory or start with a topic.";
  if(query && !options.noHistory) addHistory(query);
  if(searchController) searchController.abort();
  searchController = new AbortController();
  const requestId = ++searchSequence;
  const params = new URLSearchParams({q:query, category:categoryFilter.value, country:countryFilter.value, sort:sortFilter.value});
  resultList.classList.remove("hidden");
  emptyState.classList.add("hidden");
  resultCount.textContent = "Searching…";
  resultList.setAttribute("aria-busy", "true");
  resultList.innerHTML = '<div class="search-loading"><span class="search-spinner" aria-hidden="true"></span><span>Searching curated sources…</span></div>';
  try {
    const res = await fetch(`/api/search?${params.toString()}`, {signal:searchController.signal});
    if(!res.ok) throw new Error(`Search failed (${res.status}).`);
    const data = await res.json();
    if(requestId !== searchSequence || currentView !== "search") return;
    renderResults(data.results || []);
  } catch(error) {
    if(error.name === "AbortError" || requestId !== searchSequence) return;
    resultList.innerHTML = '<div class="directory-note"><span>!</span><p>Search could not reach the service. Check your connection and try again.</p></div>';
  } finally {
    if(requestId === searchSequence) resultList.setAttribute("aria-busy", "false");
  }
}
function cancelPendingSearch(){
  clearTimeout(inputDebounce);
  searchSequence += 1;
  if(searchController) searchController.abort();
  resultList.setAttribute("aria-busy", "false");
}
function showSaved(){
  currentView = "saved"; $("#crumbTitle").textContent = "Saved sources";
  resultsHeading.textContent = "Your saved sources"; resultsSub.textContent = "Saved to your VerifAI account.";
  const saved = getSaved();
  renderResults(saved);
  resultCount.textContent = `${saved.length} saved ${saved.length===1?"source":"sources"}`;
}
function showHistory(){
  currentView = "history"; $("#crumbTitle").textContent = "Search history";
  resultsHeading.textContent = "Your search history"; resultsSub.textContent = "Select a search to run it again. Your recent searches are saved to your account.";
  const hist = getHistory();
  resultList.classList.remove("hidden"); emptyState.classList.add("hidden");
  resultList.innerHTML = hist.length ? hist.map(q=>`<div class="history-row"><span>◷ &nbsp; ${esc(q)}</span><button data-rerun="${esc(q)}">Search again ↗</button></div>`).join("") : '<div class="empty-state"><div class="empty-icon">◷</div><h3>No searches yet</h3><p>Run a search and it will appear here.</p></div>';
  resultCount.textContent = `${hist.length} recent searches`;
}
async function toggleSave(id){
  try {
    await saveActivity("toggle_saved", {source_id:id});
    if(currentView==="saved") showSaved(); else renderResults(currentResults);
  } catch {
    resultList.insertAdjacentHTML("afterbegin", '<div class="directory-note"><span>!</span><p>Could not save this source to your account.</p></div>');
  }
}
function setActive(view){
  $$(".side-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
}
$("#searchBtn").addEventListener("click",()=>{clearTimeout(inputDebounce);search();});
input.addEventListener("input",()=>{
  clearTimeout(inputDebounce);
  if(currentView!=="search") return;
  inputDebounce=setTimeout(()=>search(input.value,{noHistory:true}),180);
});
input.addEventListener("keydown",e=>{if(e.key==="Enter"){clearTimeout(inputDebounce);search();}});
[categoryFilter,countryFilter,sortFilter].forEach(el=>el.addEventListener("change",()=>{if(currentView==="search"){clearTimeout(inputDebounce);search(input.value,{noHistory:true});}}));
$$(".chip, .essential").forEach(btn=>btn.addEventListener("click",()=>{
  clearTimeout(inputDebounce);
  if(btn.dataset.category) categoryFilter.value=btn.dataset.category;
  countryFilter.value=btn.dataset.country || "All";
  search(btn.dataset.query);
  setActive("search");
  window.scrollTo({top:0,behavior:"smooth"});
}));
$$(".region-link").forEach(btn=>btn.addEventListener("click",()=>{countryFilter.value=btn.dataset.region; categoryFilter.value="All"; search(input.value,{noHistory:true}); setActive("search");}));
$("#clearFilters").addEventListener("click",()=>{countryFilter.value="All";categoryFilter.value="All";sortFilter.value="relevance";search(input.value,{noHistory:true});});
$("#resetSearch").addEventListener("click",()=>{input.value="";countryFilter.value="All";categoryFilter.value="All";search("",{noHistory:true});});
document.addEventListener("click",e=>{
  const save=e.target.closest("[data-save]"); if(save){toggleSave(save.dataset.save);return;}
  const rerun=e.target.closest("[data-rerun]"); if(rerun){input.value=rerun.dataset.rerun;setActive("search");search();return;}
  const recent=e.target.closest("[data-recent]"); if(recent){input.value=recent.dataset.recent;setActive("search");search();return;}
  const view=e.target.closest("[data-view]"); if(view){const v=view.dataset.view;setActive(v);if(v==="saved"){cancelPendingSearch();showSaved();}else if(v==="history"){cancelPendingSearch();showHistory();}else search(input.value,{noHistory:true});}
});
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();input.focus();}});
search("",{noHistory:true});
refreshActivity().then(() => renderResults(currentResults)).catch(() => {
  resultList.innerHTML = '<div class="directory-note"><span>!</span><p>Could not load your saved account activity. Refresh the page to try again.</p></div>';
});
