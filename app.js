const DEFAULT_API_KEY = "2eac53af-b145-4616-a373-e765f6124a2d";
const API_BASE_URL = "https://data.moenv.gov.tw/api/v2/EMS_S_01";
const PENALTY_API_URL = "https://data.moenv.gov.tw/api/v2/EMS_P_46";
const NOISE_COUNT_API_URL = "https://data.moenv.gov.tw/api/v2/STAT_P_96";
const NOISE_FINE_API_URL = "https://data.moenv.gov.tw/api/v2/STAT_P_97";
const STORAGE_KEY = "moenv_ems_api_key";
const BG_COLOR_KEY = "moenv_ems_bg_color";
const DEFAULT_BG_COLOR = "#f4f7f5";
const SURFACE_COLOR_KEY = "moenv_ems_surface_color";
const DEFAULT_SURFACE_COLOR = "#ffffff";
const FONT_SIZE_KEY = "moenv_ems_font_size";
const DEFAULT_FONT_SIZE = 16;
const MIN_FONT_SIZE = 13;
const MAX_FONT_SIZE = 22;

const CATEGORIES = [
  { key: "isair", releaseKey: "airreleasedate", label: "空", fullLabel: "空氣污染", badgeClass: "badge-air" },
  { key: "iswater", releaseKey: "waterreleasedate", label: "水", fullLabel: "水污染", badgeClass: "badge-water" },
  { key: "iswaste", releaseKey: "wastereleasedate", label: "廢", fullLabel: "事業廢棄物", badgeClass: "badge-waste" },
  { key: "istoxic", releaseKey: "toxicreleasedate", label: "毒", fullLabel: "毒性化學物質", badgeClass: "badge-toxic" },
  { key: "issoil", releaseKey: "soilreleasedate", label: "土", fullLabel: "土壤污染", badgeClass: "badge-soil" },
];

const state = {
  rawRecords: [],
  filteredRecords: [],
  offset: 0,
  limit: 50,
  isBatchMode: false,
  abortController: null,
  penRawRecords: [],
  penFilteredRecords: [],
  penOffset: 0,
  penLimit: 50,
  penBatchMode: false,
  penAbortController: null,
  noiseRawRecords: [],
  noiseFilteredRecords: [],
  noiseStatRows: [],
  noiseAbortController: null,
  wasteRawRecords: [],
  wasteFilteredRecords: [],
  wasteAbortController: null,
  entityFilters: {
    ems: null,
    noise: null,
    waste: null,
  },
  activeFilterTable: null,
};

const els = {
  apiKeyInput: document.getElementById("apiKeyInput"),
  bgColorPicker: document.getElementById("bgColorPicker"),
  surfaceColorPicker: document.getElementById("surfaceColorPicker"),
  bgSwatches: document.querySelectorAll(".swatch"),
  fontSizeDecrease: document.getElementById("fontSizeDecrease"),
  fontSizeIncrease: document.getElementById("fontSizeIncrease"),
  fontSizeLabel: document.getElementById("fontSizeLabel"),
  toggleKeyBtn: document.getElementById("toggleKeyBtn"),
  saveKeyBtn: document.getElementById("saveKeyBtn"),
  apiStatus: document.getElementById("apiStatus"),
  searchForm: document.getElementById("searchForm"),
  emsnoInput: document.getElementById("emsnoInput"),
  uniformnoInput: document.getElementById("uniformnoInput"),
  countySelect: document.getElementById("countySelect"),
  categorySelect: document.getElementById("categorySelect"),
  limitSelect: document.getElementById("limitSelect"),
  searchBtn: document.getElementById("searchBtn"),
  batchLoadBtn: document.getElementById("batchLoadBtn"),
  resetBtn: document.getElementById("resetBtn"),
  keywordInput: document.getElementById("keywordInput"),
  activeOnlyCheckbox: document.getElementById("activeOnlyCheckbox"),
  progressWrap: document.getElementById("progressWrap"),
  progressFill: document.getElementById("progressFill"),
  progressText: document.getElementById("progressText"),
  statTotal: document.getElementById("statTotal"),
  statAir: document.getElementById("statAir"),
  statWater: document.getElementById("statWater"),
  statWaste: document.getElementById("statWaste"),
  statToxic: document.getElementById("statToxic"),
  statSoil: document.getElementById("statSoil"),
  pageInfo: document.getElementById("pageInfo"),
  exportCsvBtn: document.getElementById("exportCsvBtn"),
  exportExcelBtn: document.getElementById("exportExcelBtn"),
  prevPageBtn: document.getElementById("prevPageBtn"),
  nextPageBtn: document.getElementById("nextPageBtn"),
  errorBanner: document.getElementById("errorBanner"),
  resultsBody: document.getElementById("resultsBody"),
  detailModal: document.getElementById("detailModal"),
  modalBackdrop: document.getElementById("modalBackdrop"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  modalTitle: document.getElementById("modalTitle"),
  modalSubtitle: document.getElementById("modalSubtitle"),
  modalBody: document.getElementById("modalBody"),
  tabBtns: document.querySelectorAll(".tab-btn"),
  tabPanels: document.querySelectorAll(".tab-panel"),
  // Penalty (EMS_P_46)
  penSearchForm: document.getElementById("penSearchForm"),
  penEmsnoInput: document.getElementById("penEmsnoInput"),
  penBanInput: document.getElementById("penBanInput"),
  penCountySelect: document.getElementById("penCountySelect"),
  penLawSelect: document.getElementById("penLawSelect"),
  penLimitSelect: document.getElementById("penLimitSelect"),
  penSearchBtn: document.getElementById("penSearchBtn"),
  penBatchBtn: document.getElementById("penBatchBtn"),
  penResetBtn: document.getElementById("penResetBtn"),
  penKeywordInput: document.getElementById("penKeywordInput"),
  penOneYearOnly: document.getElementById("penOneYearOnly"),
  penBCalc: document.getElementById("penBCalc"),
  penUnpaidOnly: document.getElementById("penUnpaidOnly"),
  penProgressWrap: document.getElementById("penProgressWrap"),
  penProgressFill: document.getElementById("penProgressFill"),
  penProgressText: document.getElementById("penProgressText"),
  penStatTotal: document.getElementById("penStatTotal"),
  penStatMoney: document.getElementById("penStatMoney"),
  penStatImportant: document.getElementById("penStatImportant"),
  penStatUnpaid: document.getElementById("penStatUnpaid"),
  penPageInfo: document.getElementById("penPageInfo"),
  penExportCsvBtn: document.getElementById("penExportCsvBtn"),
  penExportExcelBtn: document.getElementById("penExportExcelBtn"),
  penPrevBtn: document.getElementById("penPrevBtn"),
  penNextBtn: document.getElementById("penNextBtn"),
  penErrorBanner: document.getElementById("penErrorBanner"),
  penResultsBody: document.getElementById("penResultsBody"),
  // Noise
  noiseCaseForm: document.getElementById("noiseCaseForm"),
  noiseCountySelect: document.getElementById("noiseCountySelect"),
  noiseArticleSelect: document.getElementById("noiseArticleSelect"),
  noiseScanPagesSelect: document.getElementById("noiseScanPagesSelect"),
  noiseKeywordInput: document.getElementById("noiseKeywordInput"),
  noiseOneYearOnly: document.getElementById("noiseOneYearOnly"),
  noiseBCalc: document.getElementById("noiseBCalc"),
  noiseCaseSearchBtn: document.getElementById("noiseCaseSearchBtn"),
  noiseExportExcelBtn: document.getElementById("noiseExportExcelBtn"),
  noiseExportTemplateBtn: document.getElementById("noiseExportTemplateBtn"),
  noiseProgressWrap: document.getElementById("noiseProgressWrap"),
  noiseProgressFill: document.getElementById("noiseProgressFill"),
  noiseProgressText: document.getElementById("noiseProgressText"),
  noiseErrorBanner: document.getElementById("noiseErrorBanner"),
  noiseCaseBody: document.getElementById("noiseCaseBody"),
  noiseStatInfo: document.getElementById("noiseStatInfo"),
  noiseStatYearSelect: document.getElementById("noiseStatYearSelect"),
  noiseStatLoadBtn: document.getElementById("noiseStatLoadBtn"),
  noiseStatBody: document.getElementById("noiseStatBody"),
  // Waste
  wasteCaseForm: document.getElementById("wasteCaseForm"),
  wasteCountySelect: document.getElementById("wasteCountySelect"),
  wasteTypeSelect: document.getElementById("wasteTypeSelect"),
  wasteScanPagesSelect: document.getElementById("wasteScanPagesSelect"),
  wasteKeywordInput: document.getElementById("wasteKeywordInput"),
  wasteOneYearOnly: document.getElementById("wasteOneYearOnly"),
  wasteBCalc: document.getElementById("wasteBCalc"),
  wasteCaseSearchBtn: document.getElementById("wasteCaseSearchBtn"),
  wasteExportExcelBtn: document.getElementById("wasteExportExcelBtn"),
  wasteProgressWrap: document.getElementById("wasteProgressWrap"),
  wasteProgressFill: document.getElementById("wasteProgressFill"),
  wasteProgressText: document.getElementById("wasteProgressText"),
  wasteErrorBanner: document.getElementById("wasteErrorBanner"),
  wasteCaseBody: document.getElementById("wasteCaseBody"),
  // Column Filter Popover
  colFilterBtns: document.querySelectorAll(".col-filter-btn"),
  colFilterPopover: document.getElementById("colFilterPopover"),
  colFilterCloseBtn: document.getElementById("colFilterCloseBtn"),
  colFilterSearch: document.getElementById("colFilterSearch"),
  colFilterSelectAll: document.getElementById("colFilterSelectAll"),
  colFilterList: document.getElementById("colFilterList"),
  colFilterClearBtn: document.getElementById("colFilterClearBtn"),
  colFilterApplyBtn: document.getElementById("colFilterApplyBtn"),
};

function init() {
  const savedBg = localStorage.getItem(BG_COLOR_KEY) || DEFAULT_BG_COLOR;
  applyThemeColor("bg", savedBg, false);

  const savedSurface = localStorage.getItem(SURFACE_COLOR_KEY) || DEFAULT_SURFACE_COLOR;
  applyThemeColor("surface", savedSurface, false);

  const savedFontSize = Number(localStorage.getItem(FONT_SIZE_KEY)) || DEFAULT_FONT_SIZE;
  applyFontSize(savedFontSize, false);

  els.fontSizeDecrease.addEventListener("click", () => {
    const current = Number(localStorage.getItem(FONT_SIZE_KEY)) || DEFAULT_FONT_SIZE;
    applyFontSize(current - 1, true);
  });

  els.fontSizeIncrease.addEventListener("click", () => {
    const current = Number(localStorage.getItem(FONT_SIZE_KEY)) || DEFAULT_FONT_SIZE;
    applyFontSize(current + 1, true);
  });

  els.bgColorPicker.addEventListener("input", (e) => {
    applyThemeColor("bg", e.target.value, true);
  });

  els.surfaceColorPicker.addEventListener("input", (e) => {
    applyThemeColor("surface", e.target.value, true);
  });

  els.bgSwatches.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyThemeColor(btn.dataset.target || "bg", btn.dataset.color, true);
    });
  });

  const savedKey = localStorage.getItem(STORAGE_KEY);
  els.apiKeyInput.value = savedKey || DEFAULT_API_KEY;

  els.toggleKeyBtn.addEventListener("click", () => {
    const isPassword = els.apiKeyInput.type === "password";
    els.apiKeyInput.type = isPassword ? "text" : "password";
    els.toggleKeyBtn.textContent = isPassword ? "隱藏" : "顯示";
  });

  els.saveKeyBtn.addEventListener("click", () => {
    const key = els.apiKeyInput.value.trim();
    if (!key) {
      showError("請輸入有效的 API Key。");
      return;
    }
    localStorage.setItem(STORAGE_KEY, key);
    setStatus("金鑰已儲存", "ready");
    hideError();
  });

  els.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.offset = 0;
    state.isBatchMode = false;
    fetchSinglePage();
  });

  els.batchLoadBtn.addEventListener("click", () => {
    state.offset = 0;
    state.isBatchMode = true;
    fetchBatchPages(3);
  });

  els.resetBtn.addEventListener("click", () => {
    els.emsnoInput.value = "";
    els.uniformnoInput.value = "";
    els.countySelect.value = "臺北市";
    els.categorySelect.value = "";
    els.keywordInput.value = "";
    els.activeOnlyCheckbox.checked = false;
    applyLocalFilters();
  });

  els.keywordInput.addEventListener("input", applyLocalFilters);
  els.activeOnlyCheckbox.addEventListener("change", applyLocalFilters);

  els.prevPageBtn.addEventListener("click", () => {
    if (state.offset <= 0 || state.isBatchMode) return;
    state.offset = Math.max(0, state.offset - state.limit);
    fetchSinglePage();
  });

  els.nextPageBtn.addEventListener("click", () => {
    if (state.isBatchMode) return;
    state.offset += state.limit;
    fetchSinglePage();
  });

  els.exportCsvBtn.addEventListener("click", exportToCsv);
  els.exportExcelBtn.addEventListener("click", exportToExcel);
  els.closeModalBtn.addEventListener("click", closeModal);
  els.modalBackdrop.addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // Tab switching
  els.tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Noise
  els.noiseCaseForm.addEventListener("submit", (e) => {
    e.preventDefault();
    scanNoisePenalties();
  });
  els.noiseKeywordInput.addEventListener("input", applyNoiseCaseFilter);
  els.noiseArticleSelect.addEventListener("change", applyNoiseCaseFilter);
  els.noiseOneYearOnly.addEventListener("change", applyNoiseCaseFilter);
  els.noiseBCalc.addEventListener("change", applyNoiseCaseFilter);
  els.noiseExportExcelBtn.addEventListener("click", () => {
    const art8 = state.noiseFilteredRecords.filter(
      (r) => matchesNoiseArticle(r, "art8_3") || matchesNoiseArticle(r, "art8_4")
    );
    exportNoiseDetailExcel(art8.length ? art8 : state.noiseFilteredRecords, "第8條");
  });
  els.noiseExportTemplateBtn.addEventListener("click", () => {
    const art9 = state.noiseFilteredRecords.filter((r) => matchesNoiseArticle(r, "art9_1_all"));
    exportNoiseDetailExcel(art9.length ? art9 : state.noiseFilteredRecords, "第9條");
  });
  els.noiseStatLoadBtn.addEventListener("click", loadNoiseStats);
  els.noiseStatYearSelect.addEventListener("change", renderNoiseStatsTable);

  // Waste
  els.wasteCaseForm.addEventListener("submit", (e) => {
    e.preventDefault();
    scanWastePenalties();
  });
  els.wasteTypeSelect.addEventListener("change", applyWasteCaseFilter);
  els.wasteKeywordInput.addEventListener("input", applyWasteCaseFilter);
  els.wasteOneYearOnly.addEventListener("change", applyWasteCaseFilter);
  els.wasteBCalc.addEventListener("change", applyWasteCaseFilter);
  els.wasteExportExcelBtn.addEventListener("click", () => {
    exportPenaltyExcel(state.wasteFilteredRecords, "moenv-waste-penalty", "廢棄物裁罰案件", els.wasteBCalc.checked);
  });

  // Excel-style column filter
  initColumnFilter();

  // 頁面載入後自動查詢預設縣市（臺北市）並顯示統計件數
  state.offset = 0;
  state.isBatchMode = false;
  fetchSinglePage();
}

function switchTab(tabName) {
  els.tabBtns.forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  els.tabPanels.forEach((panel) => {
    const active = panel.id === `tab-${tabName}`;
    panel.classList.toggle("hidden", !active);
    panel.classList.toggle("active", active);
  });
}

function isDarkHex(hex) {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.48;
}

function applyThemeColor(target, color, persist) {
  const root = document.documentElement.style;
  if (target === "surface") {
    root.setProperty("--surface", color);
    els.surfaceColorPicker.value = color;
    const dark = isDarkHex(color);
    root.setProperty("--text", dark ? "#f1f5f9" : "#18241e");
    root.setProperty("--text-muted", dark ? "#94a3b8" : "#5a6d63");
    root.setProperty("--surface-alt", dark ? "rgba(255, 255, 255, 0.06)" : "#f8faf9");
    root.setProperty("--input-bg", dark ? "rgba(15, 23, 42, 0.65)" : "#ffffff");
    root.setProperty("--row-hover", dark ? "rgba(255, 255, 255, 0.05)" : "#f5faf8");
    root.setProperty("--border", dark ? "#334155" : "#dce5df");
    if (persist) localStorage.setItem(SURFACE_COLOR_KEY, color);
  } else {
    root.setProperty("--bg", color);
    els.bgColorPicker.value = color;
    if (persist) localStorage.setItem(BG_COLOR_KEY, color);
  }

  els.bgSwatches.forEach((btn) => {
    if ((btn.dataset.target || "bg") === target) {
      btn.classList.toggle("active", btn.dataset.color.toLowerCase() === color.toLowerCase());
    }
  });
}

function applyFontSize(size, persist) {
  const clamped = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, size));
  document.documentElement.style.fontSize = `${clamped}px`;
  els.fontSizeLabel.textContent = `${clamped}px`;
  els.fontSizeDecrease.disabled = clamped <= MIN_FONT_SIZE;
  els.fontSizeIncrease.disabled = clamped >= MAX_FONT_SIZE;
  if (persist) {
    localStorage.setItem(FONT_SIZE_KEY, String(clamped));
  }
}

function getApiKey() {
  return els.apiKeyInput.value.trim() || DEFAULT_API_KEY;
}

function buildFilters() {
  const filters = [];
  const emsno = els.emsnoInput.value.trim().toUpperCase();
  const uniformno = els.uniformnoInput.value.trim();
  const county = els.countySelect.value;
  const category = els.categorySelect.value;

  if (emsno) filters.push(`emsno,EQ,${emsno}`);
  if (uniformno) filters.push(`uniformno,EQ,${uniformno}`);
  if (county) filters.push(`county,EQ,${county}`);
  if (category) filters.push(`${category},EQ,1`);

  return filters.join("|");
}

function buildApiUrl(offset, limit) {
  const params = new URLSearchParams({
    format: "json",
    offset: String(offset),
    limit: String(limit),
    api_key: getApiKey(),
  });

  const filters = buildFilters();
  if (filters) {
    params.set("filters", filters);
  }
  return `${API_BASE_URL}?${params.toString()}`;
}

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`);
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    const msg = data.s_message || data.message || "API 回傳格式非預期";
    throw new Error(msg);
  }
  return data;
}

async function fetchSinglePage() {
  cancelInFlight();
  state.abortController = new AbortController();
  state.limit = Number(els.limitSelect.value) || 50;

  hideError();
  setLoading(true, "查詢中...");

  try {
    const url = buildApiUrl(state.offset, state.limit);
    const records = await fetchJson(url, state.abortController.signal);
    state.rawRecords = records;
    state.entityFilters.ems = null;
    applyLocalFilters();
    setStatus("查詢完成", "ready");
  } catch (err) {
    if (err.name === "AbortError") return;
    showError(`查詢失敗：${err.message}`);
    setStatus("查詢失敗", "error");
  } finally {
    setLoading(false);
  }
}

async function fetchBatchPages(maxPages) {
  cancelInFlight();
  state.abortController = new AbortController();
  const pageSize = 1000;
  const combined = [];

  hideError();
  setLoading(true, "批次載入中...");
  els.progressWrap.classList.remove("hidden");
  updateProgress(0, maxPages, 0);

  try {
    for (let page = 0; page < maxPages; page++) {
      const offset = page * pageSize;
      const url = buildApiUrl(offset, pageSize);
      const batch = await fetchJson(url, state.abortController.signal);
      combined.push(...batch);
      updateProgress(page + 1, maxPages, combined.length);
      if (batch.length < pageSize) break;
    }

    state.rawRecords = combined;
    state.entityFilters.ems = null;
    applyLocalFilters();
    setStatus(`已載入 ${combined.length} 筆`, "ready");
  } catch (err) {
    if (err.name === "AbortError") return;
    showError(`批次載入失敗：${err.message}`);
    setStatus("載入失敗", "error");
  } finally {
    setLoading(false);
    setTimeout(() => els.progressWrap.classList.add("hidden"), 800);
  }
}

function cancelInFlight() {
  if (state.abortController) {
    state.abortController.abort();
    state.abortController = null;
  }
}

function updateProgress(currentPage, totalPages, totalLoaded) {
  const pct = Math.round((currentPage / totalPages) * 100);
  els.progressFill.style.width = `${pct}%`;
  els.progressText.textContent = `已載入 ${totalLoaded.toLocaleString()} 筆（第 ${currentPage}/${totalPages} 批）`;
}

function isActiveRecord(rec) {
  return CATEGORIES.some((c) => rec[c.key] === "1" && !rec[c.releaseKey]);
}

function applyLocalFilters() {
  const keyword = els.keywordInput.value.trim().toLowerCase();
  const activeOnly = els.activeOnlyCheckbox.checked;
  const selectedEntities = state.entityFilters.ems;

  state.filteredRecords = state.rawRecords.filter((rec) => {
    if (activeOnly && !isActiveRecord(rec)) return false;
    if (selectedEntities && !selectedEntities.has(getEntityName("ems", rec))) return false;
    if (!keyword) return true;

    const haystack = [
      rec.emsno,
      rec.facilityname,
      rec.uniformno,
      rec.county,
      rec.township,
      rec.facilityaddress,
      rec.industryname,
      rec.industryareaname,
      rec.facno,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(keyword);
  });

  renderStats();
  renderTable();
  updatePagination();
}

function renderStats() {
  const list = state.filteredRecords;
  els.statTotal.textContent = list.length.toLocaleString();
  els.statAir.textContent = list.filter((r) => r.isair === "1").length.toLocaleString();
  els.statWater.textContent = list.filter((r) => r.iswater === "1").length.toLocaleString();
  els.statWaste.textContent = list.filter((r) => r.iswaste === "1").length.toLocaleString();
  els.statToxic.textContent = list.filter((r) => r.istoxic === "1").length.toLocaleString();
  els.statSoil.textContent = list.filter((r) => r.issoil === "1").length.toLocaleString();
}

function renderCategoryBadges(rec) {
  const badges = CATEGORIES.filter((c) => rec[c.key] === "1").map((c) => {
    const released = Boolean(rec[c.releaseKey]);
    const title = released
      ? `${c.fullLabel}（已解列：${rec[c.releaseKey]}）`
      : `${c.fullLabel}（列管中）`;
    return `<span class="badge ${c.badgeClass} ${released ? "badge-released" : ""}" title="${escapeHtml(title)}">${c.label}</span>`;
  });

  return badges.length ? `<div class="badges">${badges.join("")}</div>` : `<span class="muted-text">無</span>`;
}

function renderTable() {
  const list = state.filteredRecords;
  const hasRecords = list.length > 0;
  els.exportCsvBtn.disabled = !hasRecords;
  els.exportExcelBtn.disabled = !hasRecords;

  if (list.length === 0) {
    const msg = state.rawRecords.length === 0
      ? "查無符合條件的資料，請調整查詢條件。"
      : "已載入資料中沒有符合本地關鍵字過濾的項目。";
    els.resultsBody.innerHTML = `<tr><td colspan="7" class="empty-cell">${msg}</td></tr>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  list.forEach((rec, index) => {
    const tr = document.createElement("tr");
    const hasCoords = Number(rec.wgs84lat) > 0 && Number(rec.wgs84lon) > 0;
    const mapLink = hasCoords
      ? `<a class="link-btn" href="https://www.google.com/maps?q=${encodeURIComponent(rec.wgs84lat)},${encodeURIComponent(rec.wgs84lon)}" target="_blank" rel="noopener noreferrer">地圖</a>`
      : "";

    tr.innerHTML = `
      <td class="mono">${escapeHtml(rec.emsno || "-")}</td>
      <td><strong>${escapeHtml(rec.facilityname || "-")}</strong></td>
      <td class="mono">${escapeHtml(rec.uniformno || "-")}</td>
      <td>${escapeHtml([rec.county, rec.township].filter(Boolean).join(" ") || "-")}</td>
      <td>${escapeHtml(rec.facilityaddress || "-")}</td>
      <td>${renderCategoryBadges(rec)}</td>
      <td>
        <div class="row-actions">
          <button type="button" class="btn btn-secondary btn-sm detail-btn" data-index="${index}">詳情</button>
          ${mapLink}
        </div>
      </td>
    `;
    fragment.appendChild(tr);
  });

  els.resultsBody.innerHTML = "";
  els.resultsBody.appendChild(fragment);

  els.resultsBody.querySelectorAll(".detail-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.index);
      openModal(state.filteredRecords[idx]);
    });
  });
}

function updatePagination() {
  if (state.isBatchMode) {
    els.pageInfo.textContent = `批次模式：共載入 ${state.rawRecords.length.toLocaleString()} 筆，過濾後 ${state.filteredRecords.length.toLocaleString()} 筆`;
    els.prevPageBtn.disabled = true;
    els.nextPageBtn.disabled = true;
    return;
  }

  const start = state.rawRecords.length ? state.offset + 1 : 0;
  const end = state.offset + state.rawRecords.length;
  els.pageInfo.textContent = state.rawRecords.length
    ? `第 ${start}–${end} 筆（顯示 ${state.filteredRecords.length} 筆）`
    : "目前無資料";

  els.prevPageBtn.disabled = state.offset <= 0;
  els.nextPageBtn.disabled = state.rawRecords.length < state.limit;
}

function openModal(rec) {
  if (!rec) return;
  els.modalTitle.textContent = rec.facilityname || "事業單位詳細資料";
  els.modalSubtitle.textContent = `管制編號：${rec.emsno || "-"} ｜ 統一編號：${rec.uniformno || "-"}`;

  const hasCoords = Number(rec.wgs84lat) > 0 && Number(rec.wgs84lon) > 0;
  const mapUrl = hasCoords
    ? `https://www.google.com/maps?q=${encodeURIComponent(rec.wgs84lat)},${encodeURIComponent(rec.wgs84lon)}`
    : null;

  const categoryCards = CATEGORIES.map((c) => {
    const active = rec[c.key] === "1";
    const rel = rec[c.releaseKey];
    let statusText = "未列管";
    if (active && rel) statusText = `已解列 (${rel})`;
    else if (active) statusText = "列管中";

    return `
      <div class="detail-item">
        <span>${c.fullLabel}</span>
        <strong>${escapeHtml(statusText)}</strong>
      </div>
    `;
  }).join("");

  els.modalBody.innerHTML = `
    <div class="detail-section">
      <h4>基本資料</h4>
      <div class="detail-grid">
        ${detailItem("管制編號 (emsno)", rec.emsno)}
        ${detailItem("統一編號 (uniformno)", rec.uniformno)}
        ${detailItem("工廠登記證號 (facno)", rec.facno)}
        ${detailItem("縣市 / 鄉鎮", [rec.county, rec.township].filter(Boolean).join(" "))}
        ${detailItem("戶政縣市代碼 (admino)", rec.admino)}
        ${detailItem("實際廠（場）地址", rec.facilityaddress)}
        ${detailItem("所在工業區", rec.industryareaname)}
        ${detailItem("行業別", [rec.industryid, rec.industryname].filter(Boolean).join(" - "))}
        ${detailItem("行業別三碼 (industrygroup)", rec.industrygroup)}
      </div>
    </div>

    <div class="detail-section">
      <h4>各類別列管與解列狀態</h4>
      <div class="detail-grid">${categoryCards}</div>
    </div>

    <div class="detail-section">
      <h4>地理坐標</h4>
      <div class="detail-grid">
        ${detailItem("WGS84 經度 / 緯度", hasCoords ? `${rec.wgs84lon}, ${rec.wgs84lat}` : "無座標")}
        ${detailItem("TWD97 二度分帶 (X, Y)", Number(rec.twd97tm2x) > 0 ? `${rec.twd97tm2x}, ${rec.twd97tm2y}` : "無座標")}
      </div>
      ${mapUrl ? `<p style="margin-top:10px;"><a class="link-btn" href="${mapUrl}" target="_blank" rel="noopener noreferrer">在 Google 地圖中開啟位置 ↗</a></p>` : ""}
    </div>
  `;

  els.detailModal.classList.remove("hidden");
}

function detailItem(label, value) {
  return `
    <div class="detail-item">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value || "-")}</strong>
    </div>
  `;
}

function closeModal() {
  els.detailModal.classList.add("hidden");
}

function exportToCsv() {
  if (!state.filteredRecords.length) return;
  const headers = [
    "emsno", "facilityname", "uniformno", "facno", "county", "township",
    "facilityaddress", "industryareaname", "industryid", "industryname",
    "isair", "airreleasedate", "iswater", "waterreleasedate",
    "iswaste", "wastereleasedate", "istoxic", "toxicreleasedate",
    "issoil", "soilreleasedate", "wgs84lon", "wgs84lat"
  ];

  const rows = [
    headers.join(","),
    ...state.filteredRecords.map((rec) =>
      headers.map((h) => `"${String(rec[h] ?? "").replace(/"/g, '""')}"`).join(",")
    ),
  ];

  const csvContent = "\uFEFF" + rows.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, `moenv-ems-export-${new Date().toISOString().slice(0, 10)}.csv`);
}

function buildExcelRows(records) {
  return records.map((rec) => ({
    管制編號: rec.emsno || "",
    事業名稱: rec.facilityname || "",
    統一編號: rec.uniformno || "",
    工廠登記證號: rec.facno || "",
    縣市: rec.county || "",
    鄉鎮市區: rec.township || "",
    "實際廠(場)地址": rec.facilityaddress || "",
    所在工業區: rec.industryareaname || "",
    行業別代碼: rec.industryid || "",
    行業別名稱: rec.industryname || "",
    空氣污染列管: rec.isair === "1" ? "是" : "否",
    空污解列日期: rec.airreleasedate || "",
    水污染列管: rec.iswater === "1" ? "是" : "否",
    水污解列日期: rec.waterreleasedate || "",
    廢棄物列管: rec.iswaste === "1" ? "是" : "否",
    廢棄物解列日期: rec.wastereleasedate || "",
    毒化物列管: rec.istoxic === "1" ? "是" : "否",
    毒化物解列日期: rec.toxicreleasedate || "",
    土壤列管: rec.issoil === "1" ? "是" : "否",
    土壤解列日期: rec.soilreleasedate || "",
    WGS84經度: rec.wgs84lon || "",
    WGS84緯度: rec.wgs84lat || "",
  }));
}

function exportToExcel() {
  if (!state.filteredRecords.length) return;
  const dateStr = new Date().toISOString().slice(0, 10);
  const rows = buildExcelRows(state.filteredRecords);

  if (typeof XLSX !== "undefined") {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet["!cols"] = [
      { wch: 12 }, { wch: 32 }, { wch: 12 }, { wch: 14 }, { wch: 10 }, { wch: 10 },
      { wch: 36 }, { wch: 18 }, { wch: 12 }, { wch: 24 },
      { wch: 12 }, { wch: 14 }, { wch: 12 }, { wch: 14 },
      { wch: 12 }, { wch: 14 }, { wch: 12 }, { wch: 14 },
      { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 14 },
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "列管事業單位");
    XLSX.writeFile(workbook, `moenv-ems-export-${dateStr}.xlsx`);
    return;
  }

  // Fallback: Excel 2003 SpreadsheetML (.xls) when offline / SheetJS unavailable
  const headers = Object.keys(rows[0]);
  const xmlRows = [
    `<Row>${headers.map((h) => `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`).join("")}</Row>`,
    ...rows.map(
      (row) =>
        `<Row>${headers
          .map((h) => `<Cell><Data ss:Type="String">${escapeXml(String(row[h] ?? ""))}</Data></Cell>`)
          .join("")}</Row>`
    ),
  ].join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="列管事業單位">
  <Table>${xmlRows}</Table>
 </Worksheet>
</Workbook>`;

  const blob = new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" });
  triggerDownload(blob, `moenv-ems-export-${dateStr}.xls`);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function setLoading(isLoading, statusText) {
  els.searchBtn.disabled = isLoading;
  els.batchLoadBtn.disabled = isLoading;
  if (isLoading && statusText) {
    setStatus(statusText, "loading");
  }
}

function setStatus(text, type) {
  els.apiStatus.textContent = text;
  els.apiStatus.className = `status-pill status-${type}`;
}

function showError(msg) {
  els.errorBanner.textContent = msg;
  els.errorBanner.classList.remove("hidden");
}

function hideError() {
  els.errorBanner.textContent = "";
  els.errorBanner.classList.add("hidden");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

init();


// ==========================================
// 裁罰紀錄查詢 (EMS_P_46) & 噪音裁罰查詢
// ==========================================

function buildPenaltyFilters(emsno, ban, county) {
  const filters = [];
  if (emsno) filters.push(`ems_no,EQ,${emsno}`);
  if (ban) filters.push(`ban,EQ,${ban}`);
  if (county) filters.push(`county_name,EQ,${county}`);
  return filters.join("|");
}

function buildPenaltyUrl(offset, limit, filtersStr) {
  const params = new URLSearchParams({
    format: "json",
    offset: String(offset),
    limit: String(limit),
    api_key: getApiKey(),
  });
  if (filtersStr) params.set("filters", filtersStr);
  return `${PENALTY_API_URL}?${params.toString()}`;
}

async function fetchPenaltySinglePage() {
  if (state.penAbortController) state.penAbortController.abort();
  state.penAbortController = new AbortController();
  const selectedLimit = Number(els.penLimitSelect.value) || 50;
  const hasLocalFilter = Boolean(els.penKeywordInput.value.trim() || els.penLawSelect.value);
  const hasExactId = Boolean(els.penEmsnoInput.value.trim() || els.penBanInput.value.trim());
  state.penLimit = hasLocalFilter && !hasExactId ? Math.max(selectedLimit, 1000) : selectedLimit;

  hideBanner(els.penErrorBanner);
  setPenLoading(true, "查詢裁罰中...");

  try {
    const filtersStr = buildPenaltyFilters(
      els.penEmsnoInput.value.trim().toUpperCase(),
      els.penBanInput.value.trim(),
      els.penCountySelect.value
    );
    const url = buildPenaltyUrl(state.penOffset, state.penLimit, filtersStr);
    const records = await fetchJson(url, state.penAbortController.signal);
    state.penRawRecords = records;
    applyPenaltyFilters();
    setStatus("裁罰查詢完成", "ready");
  } catch (err) {
    if (err.name === "AbortError") return;
    showBanner(els.penErrorBanner, `裁罰查詢失敗：${err.message}`);
    setStatus("查詢失敗", "error");
  } finally {
    setPenLoading(false);
  }
}

async function fetchPenaltyBatch(maxPages) {
  if (state.penAbortController) state.penAbortController.abort();
  state.penAbortController = new AbortController();
  const pageSize = 1000;
  const combined = [];

  hideBanner(els.penErrorBanner);
  setPenLoading(true, "批次載入裁罰中...");
  els.penProgressWrap.classList.remove("hidden");
  updateGenericProgress(els.penProgressFill, els.penProgressText, 0, maxPages, 0);

  try {
    const filtersStr = buildPenaltyFilters(
      els.penEmsnoInput.value.trim().toUpperCase(),
      els.penBanInput.value.trim(),
      els.penCountySelect.value
    );
    for (let page = 0; page < maxPages; page++) {
      const url = buildPenaltyUrl(page * pageSize, pageSize, filtersStr);
      const batch = await fetchJson(url, state.penAbortController.signal);
      combined.push(...batch);
      updateGenericProgress(els.penProgressFill, els.penProgressText, page + 1, maxPages, combined.length);
      if (batch.length < pageSize) break;
    }
    state.penRawRecords = combined;
    applyPenaltyFilters();
    setStatus(`已載入 ${combined.length} 筆裁罰`, "ready");
  } catch (err) {
    if (err.name === "AbortError") return;
    showBanner(els.penErrorBanner, `批次載入失敗：${err.message}`);
    setStatus("載入失敗", "error");
  } finally {
    setPenLoading(false);
    setTimeout(() => els.penProgressWrap.classList.add("hidden"), 800);
  }
}

function isWithinOneYear(dateStr) {
  if (!dateStr) return false;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return false;
  const now = new Date();
  // 告發日期須為當年度（跨年度歸零計算，故不顯示）且在一年以內
  return parsed.getFullYear() === now.getFullYear();
}

function isNoiseOrWastePenalty(rec) {
  const txt = [rec.transgress_law, rec.transgress_type, rec.gist_define].filter(Boolean).join(" ");
  return txt.includes("噪音") || txt.includes("廢棄物");
}

function annotateBValues(records) {
  const groups = new Map();
  records.forEach((rec) => {
    if (!isNoiseOrWastePenalty(rec)) return;
    const entityKey = rec.ems_no || rec.ban || rec.fac_name || rec.transgress_name || rec.document_no || "";
    const cat = [rec.transgress_law, rec.transgress_type].filter(Boolean).join(" ").includes("噪音") ? "noise" : "waste";
    const key = `${entityKey}__${cat}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(rec);
  });

  groups.forEach((list) => {
    list.sort((a, b) =>
      String(a.transgress_date || a.penalty_date || "").localeCompare(
        String(b.transgress_date || b.penalty_date || "")
      )
    );
    list.forEach((rec, idx) => {
      const bVal = idx + 1;
      rec._bValue = bVal;
      rec._bCalculatedMoney = (Number(rec.penalty_money) || 0) * bVal;
    });
  });
}

function getEffectivePenaltyMoney(rec, useBCalc) {
  const base = Number(rec.penalty_money) || 0;
  if (useBCalc && isNoiseOrWastePenalty(rec) && (rec._bCalculatedMoney || 0) > 30000) {
    return { amount: rec._bCalculatedMoney, bValue: rec._bValue, adjusted: true };
  }
  return { amount: base, bValue: null, adjusted: false };
}

function applyPenaltyFilters() {
  const law = els.penLawSelect.value;
  const keyword = els.penKeywordInput.value.trim().toLowerCase();
  const oneYearOnly = els.penOneYearOnly.checked;
  const unpaidOnly = els.penUnpaidOnly.checked;

  state.penFilteredRecords = state.penRawRecords.filter((rec) => {
    if (oneYearOnly && !isWithinOneYear(rec.transgress_date || rec.penalty_date)) return false;
    if (law) {
      const lawText = [rec.transgress_law, rec.transgress_type, rec.gist_define].filter(Boolean).join(" ");
      if (!lawText.includes(law)) return false;
    }
    if (unpaidOnly && !String(rec.paymentstate || "").includes("尚未")) return false;
    if (!keyword) return true;

    const haystack = [
      rec.ems_no,
      rec.ban,
      rec.fac_name,
      rec.transgress_name,
      rec.document_no,
      rec.county_name,
      rec.transgress_law,
      rec.transgress_type,
      rec.openinfor,
      rec.subject,
      rec.transgress_address,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(keyword);
  });

  annotateBValues(state.penFilteredRecords);
  renderPenaltyStats();
  renderPenaltyTable();
  updatePenaltyPagination();
}

function renderPenaltyStats() {
  const list = state.penFilteredRecords;
  const useBCalc = els.penBCalc.checked;
  const totalMoney = list.reduce((sum, r) => sum + getEffectivePenaltyMoney(r, useBCalc).amount, 0);
  const importantCount = list.filter((r) => r.isimportant === "是").length;
  const unpaidCount = list.filter((r) => String(r.paymentstate || "").includes("尚未")).length;

  els.penStatTotal.textContent = list.length.toLocaleString();
  els.penStatMoney.textContent = totalMoney.toLocaleString();
  els.penStatImportant.textContent = importantCount.toLocaleString();
  els.penStatUnpaid.textContent = unpaidCount.toLocaleString();
}

function renderPenaltyTable() {
  const list = state.penFilteredRecords;
  const hasRecords = list.length > 0;
  els.penExportCsvBtn.disabled = !hasRecords;
  els.penExportExcelBtn.disabled = !hasRecords;

  if (!hasRecords) {
    const msg = state.penRawRecords.length === 0
      ? "查無符合條件的裁罰紀錄，請調整查詢條件。"
      : `已從 API 取得 ${state.penRawRecords.length.toLocaleString()} 筆資料，但沒有符合目前法規／關鍵字／本年度條件的案件（可點選「批次載入」擴大範圍）。`;
    els.penResultsBody.innerHTML = `<tr><td colspan="8" class="empty-cell">${msg}</td></tr>`;
    return;
  }

  const useBCalc = els.penBCalc.checked;
  const fragment = document.createDocumentFragment();
  list.forEach((rec, idx) => {
    const tr = document.createElement("tr");
    const info = getEffectivePenaltyMoney(rec, useBCalc);
    const money = info.amount
      ? `NT$ ${info.amount.toLocaleString()}${info.adjusted ? ` (B=${info.bValue})` : ""}`
      : "-";
    tr.innerHTML = `
      <td class="mono">${escapeHtml(rec.penalty_date || "-")}</td>
      <td class="mono">${escapeHtml(rec.document_no || "-")}</td>
      <td><strong>${escapeHtml(rec.fac_name || rec.transgress_name || "-")}</strong></td>
      <td>${escapeHtml(rec.county_name || "-")}</td>
      <td>${escapeHtml(rec.transgress_law || "-")}</td>
      <td class="mono">${escapeHtml(money)}</td>
      <td>${escapeHtml(rec.paymentstate || "-")}</td>
      <td><button type="button" class="btn btn-secondary btn-sm pen-detail-btn" data-index="${idx}">詳情</button></td>
    `;
    fragment.appendChild(tr);
  });

  els.penResultsBody.innerHTML = "";
  els.penResultsBody.appendChild(fragment);
  els.penResultsBody.querySelectorAll(".pen-detail-btn").forEach((btn) => {
    btn.addEventListener("click", () => openPenaltyModal(state.penFilteredRecords[Number(btn.dataset.index)]));
  });
}

function updatePenaltyPagination() {
  if (state.penBatchMode) {
    els.penPageInfo.textContent = `批次模式：共載入 ${state.penRawRecords.length.toLocaleString()} 筆，過濾後 ${state.penFilteredRecords.length.toLocaleString()} 筆`;
    els.penPrevBtn.disabled = true;
    els.penNextBtn.disabled = true;
    return;
  }
  const start = state.penRawRecords.length ? state.penOffset + 1 : 0;
  const end = state.penOffset + state.penRawRecords.length;
  els.penPageInfo.textContent = state.penRawRecords.length
    ? `第 ${start}–${end} 筆（顯示 ${state.penFilteredRecords.length} 筆）`
    : "目前無資料";
  els.penPrevBtn.disabled = state.penOffset <= 0;
  els.penNextBtn.disabled = state.penRawRecords.length < state.penLimit;
}

function openPenaltyModal(rec) {
  if (!rec) return;
  els.modalTitle.textContent = rec.fac_name || rec.transgress_name || "裁罰處分詳細資料";
  els.modalSubtitle.textContent = `裁處書字號：${rec.document_no || "-"} ｜ 管制編號：${rec.ems_no || "-"} ｜ 統一編號：${rec.ban || "-"}`;

  const money = Number(rec.penalty_money) ? `NT$ ${Number(rec.penalty_money).toLocaleString()}` : "0";
  els.modalBody.innerHTML = `
    <div class="detail-section">
      <h4>處分基本資料</h4>
      <div class="detail-grid">
        ${detailItem("裁處機關", rec.county_name)}
        ${detailItem("裁處書字號", rec.document_no)}
        ${detailItem("裁處日期", rec.penalty_date)}
        ${detailItem("違反日期", rec.transgress_date)}
        ${detailItem("事業／受處分人", rec.fac_name || rec.transgress_name)}
        ${detailItem("管制編號 / 統一編號", `${rec.ems_no || "-"} / ${rec.ban || "-"}`)}
        ${detailItem("事業地址", rec.fac_address)}
        ${detailItem("違規地點", rec.transgress_address)}
      </div>
    </div>

    <div class="detail-section">
      <h4>違規事實與法規</h4>
      <div class="detail-grid">
        ${detailItem("污染／違規類別", rec.transgress_type)}
        ${detailItem("違反法令", rec.transgress_law)}
        ${detailItem("裁處依據", rec.gist_define)}
        ${detailItem("處分主旨", rec.subject)}
      </div>
      <div class="detail-item" style="margin-top:10px;">
        <span>違反事實 (openinfor)</span>
        <strong>${escapeHtml(rec.openinfor || "-")}</strong>
      </div>
    </div>

    <div class="detail-section">
      <h4>裁罰金額與改善進度</h4>
      <div class="detail-grid">
        ${detailItem("裁處金額", money)}
        ${detailItem("處分種類", rec.penaltykind)}
        ${detailItem("繳款狀態", rec.paymentstate)}
        ${detailItem("改善狀況 / 限期", `${rec.is_improve || "-"} ${rec.improve_deadline ? `(${rec.improve_deadline})` : ""}`)}
        ${detailItem("是否重大違規", rec.isimportant)}
        ${detailItem("是否訴願訴訟", rec.ispetition === "1" ? `是 (${rec.petition_results || rec.petition_agency || ""})` : "否")}
      </div>
    </div>
  `;
  els.detailModal.classList.remove("hidden");
}

// 噪音裁罰案件掃描 (EMS_P_46 篩選)
async function scanNoisePenalties() {
  if (state.noiseAbortController) state.noiseAbortController.abort();
  state.noiseAbortController = new AbortController();

  const maxPages = Number(els.noiseScanPagesSelect.value) || 5;
  const pageSize = 1000;
  const county = els.noiseCountySelect.value;
  const filtersStr = county ? `county_name,EQ,${county}` : "";
  const noiseMatches = [];

  hideBanner(els.noiseErrorBanner);
  els.noiseCaseSearchBtn.disabled = true;
  els.noiseProgressWrap.classList.remove("hidden");
  updateGenericProgress(els.noiseProgressFill, els.noiseProgressText, 0, maxPages, 0);
  setStatus("掃描噪音裁罰中...", "loading");

  try {
    for (let page = 0; page < maxPages; page++) {
      const url = buildPenaltyUrl(page * pageSize, pageSize, filtersStr);
      const batch = await fetchJson(url, state.noiseAbortController.signal);
      const filtered = batch.filter((rec) => {
        const txt = [rec.transgress_law, rec.transgress_type, rec.gist_define, rec.openinfor].filter(Boolean).join(" ");
        return txt.includes("噪音");
      });
      noiseMatches.push(...filtered);
      updateGenericProgress(els.noiseProgressFill, els.noiseProgressText, page + 1, maxPages, noiseMatches.length);
      if (batch.length < pageSize) break;
    }

    state.noiseRawRecords = noiseMatches;
    state.entityFilters.noise = null;
    applyNoiseCaseFilter();
    setStatus(`找到 ${noiseMatches.length} 筆噪音裁罰`, "ready");
  } catch (err) {
    if (err.name === "AbortError") return;
    showBanner(els.noiseErrorBanner, `噪音裁罰掃描失敗：${err.message}`);
    setStatus("掃描失敗", "error");
  } finally {
    els.noiseCaseSearchBtn.disabled = false;
    setTimeout(() => els.noiseProgressWrap.classList.add("hidden"), 800);
  }
}

const NOISE_ARTICLE_PATTERNS = {
  art8_3: /第\s*[8八]\s*條\s*第\s*[3三]\s*款/,
  art8_4: /第\s*[8八]\s*條\s*第\s*[4四]\s*款/,
  art9_1_1: /第\s*[9九]\s*條\s*第\s*[1一]\s*項\s*第\s*[1一]\s*款/,
  art9_1_2: /第\s*[9九]\s*條\s*第\s*[1一]\s*項\s*第\s*[2二]\s*款/,
  art9_1_3: /第\s*[9九]\s*條\s*第\s*[1一]\s*項\s*第\s*[3三]\s*款/,
  art9_1_4: /第\s*[9九]\s*條\s*第\s*[1一]\s*項\s*第\s*[4四]\s*款/,
  art9_1_5: /第\s*[9九]\s*條\s*第\s*[1一]\s*項\s*第\s*[5五]\s*款/,
  art9_1_6: /第\s*[9九]\s*條\s*第\s*[1一]\s*項\s*第\s*[6六]\s*款/,
  art9_1_all: /第\s*[9九]\s*條\s*第\s*[1一]\s*項\s*第\s*[1-6一二三四五六]\s*款/,
};

function matchesNoiseArticle(rec, mode) {
  if (mode === "all") return true;
  const lawText = [rec.transgress_law, rec.gist_define, rec.subject, rec.openinfor].filter(Boolean).join(" ");
  if (mode === "target_all") {
    return (
      NOISE_ARTICLE_PATTERNS.art8_3.test(lawText) ||
      NOISE_ARTICLE_PATTERNS.art8_4.test(lawText) ||
      NOISE_ARTICLE_PATTERNS.art9_1_all.test(lawText)
    );
  }
  const pattern = NOISE_ARTICLE_PATTERNS[mode];
  return pattern ? pattern.test(lawText) : true;
}

function applyNoiseCaseFilter() {
  const kw = els.noiseKeywordInput.value.trim().toLowerCase();
  const articleMode = els.noiseArticleSelect.value;
  const oneYearOnly = els.noiseOneYearOnly.checked;
  const selectedEntities = state.entityFilters.noise;
  state.noiseFilteredRecords = state.noiseRawRecords.filter((rec) => {
    if (oneYearOnly && !isWithinOneYear(rec.transgress_date || rec.penalty_date)) return false;
    if (!matchesNoiseArticle(rec, articleMode)) return false;
    if (selectedEntities && !selectedEntities.has(getEntityName("noise", rec))) return false;
    if (!kw) return true;
    const txt = [rec.fac_name, rec.transgress_name, rec.transgress_address, rec.openinfor, rec.document_no, rec.county_name]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return txt.includes(kw);
  });

  const list = state.noiseFilteredRecords;
  annotateBValues(list);
  const useBCalc = els.noiseBCalc.checked;
  els.noiseExportExcelBtn.disabled = list.length === 0;
  els.noiseExportTemplateBtn.disabled = list.length === 0;

  if (!list.length) {
    els.noiseCaseBody.innerHTML = `<tr><td colspan="7" class="empty-cell">查無符合的噪音管制法裁罰案件（可嘗試增加掃描批次深度或清除關鍵字）。</td></tr>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  list.forEach((rec, idx) => {
    const tr = document.createElement("tr");
    const info = getEffectivePenaltyMoney(rec, useBCalc);
    const money = info.amount
      ? `NT$ ${info.amount.toLocaleString()}${info.adjusted ? ` (B=${info.bValue})` : ""}`
      : "-";
    tr.innerHTML = `
      <td class="mono">${escapeHtml(rec.penalty_date || "-")}</td>
      <td class="mono">${escapeHtml(rec.document_no || "-")}</td>
      <td><strong>${escapeHtml(rec.fac_name || rec.transgress_name || "-")}</strong></td>
      <td>${escapeHtml(rec.county_name || "-")}</td>
      <td>${escapeHtml(rec.transgress_law || "-")}</td>
      <td class="mono">${escapeHtml(money)}</td>
      <td><button type="button" class="btn btn-secondary btn-sm noise-detail-btn" data-index="${idx}">詳情</button></td>
    `;
    fragment.appendChild(tr);
  });

  els.noiseCaseBody.innerHTML = "";
  els.noiseCaseBody.appendChild(fragment);
  els.noiseCaseBody.querySelectorAll(".noise-detail-btn").forEach((btn) => {
    btn.addEventListener("click", () => openPenaltyModal(state.noiseFilteredRecords[Number(btn.dataset.index)]));
  });
}

// 噪音罰鍰統計 (STAT_P_96 + STAT_P_97)
async function loadNoiseStats() {
  els.noiseStatLoadBtn.disabled = true;
  setStatus("載入噪音統計中...", "loading");

  try {
    const key = encodeURIComponent(getApiKey());
    const [counts, fines] = await Promise.all([
      fetchJson(`${NOISE_COUNT_API_URL}?format=json&offset=0&limit=1000&api_key=${key}`),
      fetchJson(`${NOISE_FINE_API_URL}?format=json&offset=0&limit=1000&api_key=${key}`),
    ]);

    const fineMap = new Map();
    fines.forEach((f) => fineMap.set(`${f.year}__${f.category}`, f.itemvalue));

    state.noiseStatRows = counts
      .filter((c) => c.category === "臺北市")
      .map((c) => ({
        year: c.year || "",
        category: c.category || "",
        countValue: c.itemvalue || "0",
        fineValue: fineMap.get(`${c.year}__${c.category}`) || "-",
      }));

    const years = [...new Set(state.noiseStatRows.map((r) => r.year).filter(Boolean))].sort((a, b) => Number(b) - Number(a));
    els.noiseStatYearSelect.innerHTML = `<option value="">全部年度</option>` +
      years.map((y) => `<option value="${escapeHtml(y)}">民國 ${escapeHtml(y)} 年</option>`).join("");

    renderNoiseStatsTable();
    setStatus("噪音統計載入完成", "ready");
  } catch (err) {
    showBanner(els.noiseErrorBanner, `噪音統計載入失敗：${err.message}`);
    setStatus("載入失敗", "error");
  } finally {
    els.noiseStatLoadBtn.disabled = false;
  }
}

function renderNoiseStatsTable() {
  const selectedYear = els.noiseStatYearSelect.value;
  const rows = selectedYear
    ? state.noiseStatRows.filter((r) => r.year === selectedYear)
    : state.noiseStatRows;

  els.noiseStatInfo.textContent = `共 ${rows.length} 筆統計資料`;

  if (!rows.length) {
    els.noiseStatBody.innerHTML = `<tr><td colspan="4" class="empty-cell">查無統計資料。</td></tr>`;
    return;
  }

  els.noiseStatBody.innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td class="mono">民國 ${escapeHtml(r.year)} 年</td>
        <td><strong>${escapeHtml(r.category)}</strong></td>
        <td class="mono">${escapeHtml(r.countValue)} 次</td>
        <td class="mono">${escapeHtml(r.fineValue)} 千元</td>
      </tr>
    `
    )
    .join("");
}

function exportPenaltyCsv(records, prefix) {
  if (!records.length) return;
  const headers = [
    "penalty_date", "document_no", "ems_no", "ban", "fac_name", "county_name",
    "transgress_date", "transgress_type", "transgress_law", "penalty_money",
    "paymentstate", "is_improve", "improve_deadline", "transgress_address", "openinfor"
  ];
  const rows = [
    headers.join(","),
    ...records.map((rec) => headers.map((h) => `"${String(rec[h] ?? "").replace(/"/g, '""')}"`).join(",")),
  ];
  const blob = new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  triggerDownload(blob, `${prefix}-${new Date().toISOString().slice(0, 10)}.csv`);
}

function exportPenaltyExcel(records, prefix, sheetName, forceBCalc) {
  if (!records.length) return;
  const dateStr = new Date().toISOString().slice(0, 10);
  const useBCalc = typeof forceBCalc === "boolean"
    ? forceBCalc
    : (prefix.includes("noise") ? els.noiseBCalc.checked : els.wasteBCalc.checked);
  const rows = records.map((rec) => {
    const info = getEffectivePenaltyMoney(rec, useBCalc);
    return {
    裁處日期: rec.penalty_date || "",
    裁處書字號: rec.document_no || "",
    管制編號: rec.ems_no || "",
    統一編號: rec.ban || "",
    "事業／受處分人": rec.fac_name || rec.transgress_name || "",
    裁處機關: rec.county_name || "",
    違反日期: rec.transgress_date || "",
    違規類別: rec.transgress_type || "",
    違反法令: rec.transgress_law || "",
    "裁處金額(元)": info.adjusted ? `${info.amount} (B=${info.bValue})` : String(info.amount),
    繳款狀態: rec.paymentstate || "",
    改善狀態: rec.is_improve || "",
    限改日期: rec.improve_deadline || "",
    違規地點: rec.transgress_address || "",
    違反事實: rec.openinfor || "",
  };
  });

  if (typeof XLSX !== "undefined") {
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, `${prefix}-${dateStr}.xlsx`);
    return;
  }

  const headers = Object.keys(rows[0]);
  const xmlRows = [
    `<Row>${headers.map((h) => `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`).join("")}</Row>`,
    ...rows.map(
      (row) => `<Row>${headers.map((h) => `<Cell><Data ss:Type="String">${escapeXml(String(row[h] ?? ""))}</Data></Cell>`).join("")}</Row>`
    ),
  ].join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="${escapeXml(sheetName)}">
  <Table>${xmlRows}</Table>
 </Worksheet>
</Workbook>`;
  triggerDownload(new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" }), `${prefix}-${dateStr}.xls`);
}

function setPenLoading(isLoading, statusText) {
  els.penSearchBtn.disabled = isLoading;
  els.penBatchBtn.disabled = isLoading;
  if (isLoading && statusText) setStatus(statusText, "loading");
}

function updateGenericProgress(fillEl, textEl, page, totalPages, count) {
  const pct = Math.round((page / totalPages) * 100);
  fillEl.style.width = `${pct}%`;
  textEl.textContent = `已處理 ${page}/${totalPages} 批（符合 ${count.toLocaleString()} 筆）`;
}

function showBanner(el, msg) {
  el.textContent = msg;
  el.classList.remove("hidden");
}

function hideBanner(el) {
  el.textContent = "";
  el.classList.add("hidden");
}


function toRocDateStr(dateStr) {
  if (!dateStr) return "";
  const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return dateStr;
  const rocYear = Number(m[1]) - 1911;
  return `${rocYear}年${m[2]}月${m[3]}日`;
}

function extractInspectionNo(rec) {
  const txt = [rec.openinfor, rec.subject, rec.inspection_condition].filter(Boolean).join(" ");
  const m = txt.match(/\b(G\d{8,15})\b/i);
  return m ? m[1].toUpperCase() : (rec.ems_no || "-");
}

function extractNoiseDb(rec) {
  const txt = [rec.openinfor, rec.subject].filter(Boolean).join(" ");
  const m = txt.match(/(\d+(?:\.\d+)?)\s*(?:dB(?:\(A\))?|分貝)/i);
  return m ? m[1] : "-";
}

function exportNoiseDetailExcel(records, articlePrefix = "") {
  if (!records.length) return;

  const sorted = [...records].sort((a, b) =>
    String(a.transgress_date || a.penalty_date || "").localeCompare(
      String(b.transgress_date || b.penalty_date || "")
    )
  );

  const first = sorted[0];
  const uniqueNames = [...new Set(sorted.map((r) => r.fac_name || r.transgress_name).filter(Boolean))];
  const uniqueBans = [...new Set(sorted.map((r) => r.ban).filter(Boolean))];
  const uniqueEms = [...new Set(sorted.map((r) => r.ems_no).filter(Boolean))];

  const titleName = uniqueNames.length === 1 ? uniqueNames[0] : `${first.county_name || "臺北市"}列管事業`;
  const row1Text = `「${titleName}」噪音污染歷次裁罰明細表`;
  const row2Text = `承造人：${uniqueNames.join("、") || "-"}`;
  const row3Text = `管制編號：${uniqueEms.join("、") || "-"}    統一編號：${uniqueBans.join("、") || "-"}`;
  const headers = ["項次", "稽查編號", "告發日期", "稽查地點", "告發單號", "修正後音量", "處分方式", "預罰緩金額"];

  const useBCalc = els.noiseBCalc.checked;
  const dataRows = sorted.map((rec, idx) => {
    const info = getEffectivePenaltyMoney(rec, useBCalc);
    const isZero = info.amount === 0;
    const method = rec.penaltykind || rec.is_improve || rec.subject || "-";
    const moneyText = isZero
      ? "0(首次/限期改善)"
      : info.adjusted
        ? `${info.amount} (B=${info.bValue})`
        : String(info.amount);
    return {
      isZero,
      values: [
        idx + 1,
        extractInspectionNo(rec),
        toRocDateStr(rec.transgress_date || rec.penalty_date),
        rec.transgress_address || rec.fac_address || "-",
        rec.document_no || "-",
        extractNoiseDb(rec),
        method,
        moneyText,
      ],
    };
  });

  const dateStr = new Date().toISOString().slice(0, 10);
  const sheetName = dateStr.replace(/-/g, "");

  if (typeof XLSX !== "undefined") {
    const aoa = [
      [row1Text, "", "", "", "", "", "", ""],
      [row2Text, "", "", "", "", "", "", ""],
      [row3Text, "", "", "", "", "", "", ""],
      headers,
      ...dataRows.map((r) => r.values),
    ];

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws["!merges"] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 7 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 7 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: 7 } },
    ];
    ws["!cols"] = [
      { wch: 8 },
      { wch: 18 },
      { wch: 15 },
      { wch: 36 },
      { wch: 16 },
      { wch: 12 },
      { wch: 28 },
      { wch: 18 },
    ];

    const thinBorder = {
      top: { style: "thin", color: { rgb: "000000" } },
      bottom: { style: "thin", color: { rgb: "000000" } },
      left: { style: "thin", color: { rgb: "000000" } },
      right: { style: "thin", color: { rgb: "000000" } },
    };

    // Style title & subtitle rows
    for (let r = 0; r <= 2; r++) {
      const ref = XLSX.utils.encode_cell({ r, c: 0 });
      if (ws[ref]) {
        ws[ref].s = {
          font: { name: "標楷體", sz: r === 0 ? 14 : 12, bold: false },
          alignment: { horizontal: "left", vertical: "center" },
        };
      }
    }

    // Style header row (row index 3)
    for (let c = 0; c < 8; c++) {
      const ref = XLSX.utils.encode_cell({ r: 3, c });
      if (ws[ref]) {
        ws[ref].s = {
          font: { name: "標楷體", sz: 11, bold: true },
          alignment: { horizontal: "center", vertical: "center" },
          border: thinBorder,
          fill: { fgColor: { rgb: "FFFFFF" } },
        };
      }
    }

    // Style data rows (row index 4+)
    dataRows.forEach((rowObj, idx) => {
      const r = 4 + idx;
      const fillRgb = rowObj.isZero ? "C0C0C0" : "FFFFFF";
      for (let c = 0; c < 8; c++) {
        const ref = XLSX.utils.encode_cell({ r, c });
        if (ws[ref]) {
          ws[ref].t = "s";
          ws[ref].v = String(ws[ref].v ?? "");
          ws[ref].s = {
            font: { name: "標楷體", sz: 11 },
            alignment: { horizontal: "center", vertical: "center", wrapText: true },
            border: thinBorder,
            fill: { fgColor: { rgb: fillRgb } },
          };
        }
      }
    });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    const filePrefix = articlePrefix ? `${articlePrefix}-噪音污染歷次裁罰明細表` : "噪音污染歷次裁罰明細表";
    XLSX.writeFile(wb, `${filePrefix}-${dateStr}.xlsx`);
    return;
  }

  // Fallback: Excel 2003 SpreadsheetML (.xls) preserving merged headers & #C0C0C0 highlight
  const xmlBody = [
    `<Row><Cell ss:MergeAcross="7"><Data ss:Type="String">${escapeXml(row1Text)}</Data></Cell></Row>`,
    `<Row><Cell ss:MergeAcross="7"><Data ss:Type="String">${escapeXml(row2Text)}</Data></Cell></Row>`,
    `<Row><Cell ss:MergeAcross="7"><Data ss:Type="String">${escapeXml(row3Text)}</Data></Cell></Row>`,
    `<Row>${headers.map((h) => `<Cell ss:StyleID="hdr"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`).join("")}</Row>`,
    ...dataRows.map((rowObj) => {
      const sid = rowObj.isZero ? "gray" : "norm";
      return `<Row>${rowObj.values
        .map((v) => `<Cell ss:StyleID="${sid}"><Data ss:Type="String">${escapeXml(String(v))}</Data></Cell>`)
        .join("")}</Row>`;
    }),
  ].join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="hdr"><Font ss:Bold="1"/><Interior ss:Color="#FFFFFF" ss:Pattern="Solid"/></Style>
  <Style ss:ID="norm"><Interior ss:Color="#FFFFFF" ss:Pattern="Solid"/></Style>
  <Style ss:ID="gray"><Interior ss:Color="#C0C0C0" ss:Pattern="Solid"/></Style>
 </Styles>
 <Worksheet ss:Name="${escapeXml(sheetName)}">
  <Table>${xmlBody}</Table>
 </Worksheet>
</Workbook>`;
  triggerDownload(new Blob([xml], { type: "application/vnd.ms-excel;charset=utf-8;" }), `噪音污染歷次裁罰明細表-${dateStr}.xls`);
}


// 廢棄物裁罰案件掃描 (EMS_P_46 篩選)
async function scanWastePenalties() {
  if (state.wasteAbortController) state.wasteAbortController.abort();
  state.wasteAbortController = new AbortController();

  const maxPages = Number(els.wasteScanPagesSelect.value) || 5;
  const pageSize = 1000;
  const county = els.wasteCountySelect.value;
  const filtersStr = county ? `county_name,EQ,${county}` : "";
  const matches = [];

  hideBanner(els.wasteErrorBanner);
  els.wasteCaseSearchBtn.disabled = true;
  els.wasteProgressWrap.classList.remove("hidden");
  updateGenericProgress(els.wasteProgressFill, els.wasteProgressText, 0, maxPages, 0);
  setStatus("掃描廢棄物裁罰中...", "loading");

  try {
    for (let page = 0; page < maxPages; page++) {
      const url = buildPenaltyUrl(page * pageSize, pageSize, filtersStr);
      const batch = await fetchJson(url, state.wasteAbortController.signal);
      const filtered = batch.filter((rec) => {
        const txt = [rec.transgress_law, rec.transgress_type, rec.gist_define].filter(Boolean).join(" ");
        return txt.includes("廢棄物");
      });
      matches.push(...filtered);
      updateGenericProgress(els.wasteProgressFill, els.wasteProgressText, page + 1, maxPages, matches.length);
      if (batch.length < pageSize) break;
    }

    state.wasteRawRecords = matches;
    state.entityFilters.waste = null;
    applyWasteCaseFilter();
    setStatus(`找到 ${matches.length} 筆廢棄物裁罰`, "ready");
  } catch (err) {
    if (err.name === "AbortError") return;
    showBanner(els.wasteErrorBanner, `廢棄物裁罰掃描失敗：${err.message}`);
    setStatus("掃描失敗", "error");
  } finally {
    els.wasteCaseSearchBtn.disabled = false;
    setTimeout(() => els.wasteProgressWrap.classList.add("hidden"), 800);
  }
}

function applyWasteCaseFilter() {
  const kw = els.wasteKeywordInput.value.trim().toLowerCase();
  const typeFilter = els.wasteTypeSelect.value;
  const oneYearOnly = els.wasteOneYearOnly.checked;
  const selectedEntities = state.entityFilters.waste;

  state.wasteFilteredRecords = state.wasteRawRecords.filter((rec) => {
    if (oneYearOnly && !isWithinOneYear(rec.transgress_date || rec.penalty_date)) return false;
    if (typeFilter !== "all") {
      const typeText = [rec.transgress_type, rec.transgress_law].filter(Boolean).join(" ");
      if (!typeText.includes(typeFilter)) return false;
    }
    if (selectedEntities && !selectedEntities.has(getEntityName("waste", rec))) return false;
    if (!kw) return true;
    const txt = [rec.ems_no, rec.ban, rec.fac_name, rec.transgress_name, rec.transgress_address, rec.openinfor, rec.document_no]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return txt.includes(kw);
  });

  const useBCalc = els.wasteBCalc.checked;
  annotateBValues(state.wasteFilteredRecords);
  if (useBCalc) {
    state.wasteFilteredRecords = state.wasteFilteredRecords.filter(
      (rec) => getEffectivePenaltyMoney(rec, true).adjusted
    );
  }
  const list = state.wasteFilteredRecords;
  els.wasteExportExcelBtn.disabled = list.length === 0;

  if (!list.length) {
    els.wasteCaseBody.innerHTML = `<tr><td colspan="7" class="empty-cell">查無符合的廢棄物清理法裁罰案件（可嘗試增加掃描批次深度或清除關鍵字）。</td></tr>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  list.forEach((rec, idx) => {
    const tr = document.createElement("tr");
    const info = getEffectivePenaltyMoney(rec, useBCalc);
    const money = info.amount
      ? `NT$ ${info.amount.toLocaleString()}${info.adjusted ? ` (B=${info.bValue})` : ""}`
      : "-";
    tr.innerHTML = `
      <td class="mono">${escapeHtml(rec.transgress_date || "-")}</td>
      <td class="mono">${escapeHtml(rec.penalty_date || "-")}</td>
      <td class="mono">${escapeHtml(rec.document_no || "-")}</td>
      <td><strong>${escapeHtml(rec.fac_name || rec.transgress_name || "-")}</strong></td>
      <td>${escapeHtml(rec.transgress_law || "-")}</td>
      <td class="mono">${escapeHtml(money)}</td>
      <td><button type="button" class="btn btn-secondary btn-sm waste-detail-btn" data-index="${idx}">詳情</button></td>
    `;
    fragment.appendChild(tr);
  });

  els.wasteCaseBody.innerHTML = "";
  els.wasteCaseBody.appendChild(fragment);
  els.wasteCaseBody.querySelectorAll(".waste-detail-btn").forEach((btn) => {
    btn.addEventListener("click", () => openPenaltyModal(state.wasteFilteredRecords[Number(btn.dataset.index)]));
  });
}


// ==========================================
// 事業單位欄位 Excel 式篩選功能
// ==========================================

function getEntityName(tableKey, rec) {
  if (tableKey === "ems") return (rec.facilityname || "-").trim() || "-";
  return (rec.fac_name || rec.transgress_name || "-").trim() || "-";
}

function getBaseRecordsForEntityFilter(tableKey) {
  if (tableKey === "ems") {
    const keyword = els.keywordInput.value.trim().toLowerCase();
    const activeOnly = els.activeOnlyCheckbox.checked;
    return state.rawRecords.filter((rec) => {
      if (activeOnly && !isActiveRecord(rec)) return false;
      if (!keyword) return true;
      const haystack = [
        rec.emsno, rec.facilityname, rec.uniformno, rec.county, rec.township,
        rec.facilityaddress, rec.industryname, rec.industryareaname, rec.facno,
      ].filter(Boolean).join(" ").toLowerCase();
      return haystack.includes(keyword);
    });
  }
  if (tableKey === "noise") {
    const kw = els.noiseKeywordInput.value.trim().toLowerCase();
    const articleMode = els.noiseArticleSelect.value;
    const oneYearOnly = els.noiseOneYearOnly.checked;
    return state.noiseRawRecords.filter((rec) => {
      if (oneYearOnly && !isWithinOneYear(rec.transgress_date || rec.penalty_date)) return false;
      if (!matchesNoiseArticle(rec, articleMode)) return false;
      if (!kw) return true;
      const txt = [rec.fac_name, rec.transgress_name, rec.transgress_address, rec.openinfor, rec.document_no, rec.county_name]
        .filter(Boolean).join(" ").toLowerCase();
      return txt.includes(kw);
    });
  }
  const kw = els.wasteKeywordInput.value.trim().toLowerCase();
  const typeFilter = els.wasteTypeSelect.value;
  const oneYearOnly = els.wasteOneYearOnly.checked;
  return state.wasteRawRecords.filter((rec) => {
    if (oneYearOnly && !isWithinOneYear(rec.transgress_date || rec.penalty_date)) return false;
    if (typeFilter !== "all") {
      const typeText = [rec.transgress_type, rec.transgress_law].filter(Boolean).join(" ");
      if (!typeText.includes(typeFilter)) return false;
    }
    if (!kw) return true;
    const txt = [rec.ems_no, rec.ban, rec.fac_name, rec.transgress_name, rec.transgress_address, rec.openinfor, rec.document_no]
      .filter(Boolean).join(" ").toLowerCase();
    return txt.includes(kw);
  });
}

let columnFilterDraft = new Set();
let columnFilterEntries = [];

function initColumnFilter() {
  els.colFilterBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openColumnFilter(btn.dataset.filterTable, btn);
    });
  });

  els.colFilterCloseBtn.addEventListener("click", closeColumnFilter);

  els.colFilterSearch.addEventListener("input", renderColumnFilterList);

  els.colFilterSelectAll.addEventListener("change", () => {
    const checked = els.colFilterSelectAll.checked;
    const kw = els.colFilterSearch.value.trim().toLowerCase();
    columnFilterEntries.forEach(([name]) => {
      if (!kw || name.toLowerCase().includes(kw)) {
        if (checked) columnFilterDraft.add(name);
        else columnFilterDraft.delete(name);
      }
    });
    renderColumnFilterList();
    commitColumnFilterDraft();
  });

  els.colFilterClearBtn.addEventListener("click", () => {
    if (!state.activeFilterTable) return;
    state.entityFilters[state.activeFilterTable] = null;
    applyTableFilterByKey(state.activeFilterTable);
    updateFilterButtonStates();
    closeColumnFilter();
  });

  els.colFilterApplyBtn.addEventListener("click", () => {
    commitColumnFilterDraft();
    closeColumnFilter();
  });

  document.addEventListener("click", (e) => {
    if (
      !els.colFilterPopover.classList.contains("hidden") &&
      !els.colFilterPopover.contains(e.target) &&
      !e.target.closest(".col-filter-btn")
    ) {
      closeColumnFilter();
    }
  });
}

function openColumnFilter(tableKey, anchorEl) {
  state.activeFilterTable = tableKey;
  const records = getBaseRecordsForEntityFilter(tableKey);
  const counts = new Map();
  records.forEach((rec) => {
    const name = getEntityName(tableKey, rec);
    counts.set(name, (counts.get(name) || 0) + 1);
  });

  columnFilterEntries = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-Hant"));
  const existing = state.entityFilters[tableKey];
  columnFilterDraft = existing
    ? new Set(existing)
    : new Set(columnFilterEntries.map(([name]) => name));

  els.colFilterSearch.value = "";
  renderColumnFilterList();

  const rect = anchorEl.getBoundingClientRect();
  els.colFilterPopover.classList.remove("hidden");
  const popWidth = els.colFilterPopover.offsetWidth || 300;
  const left = Math.min(window.innerWidth - popWidth - 12, Math.max(12, rect.left - 80));
  const top = Math.min(window.innerHeight - 360, rect.bottom + 6);
  els.colFilterPopover.style.left = `${left}px`;
  els.colFilterPopover.style.top = `${Math.max(12, top)}px`;
  els.colFilterSearch.focus();
}

function renderColumnFilterList() {
  const kw = els.colFilterSearch.value.trim().toLowerCase();
  const visible = columnFilterEntries.filter(([name]) => !kw || name.toLowerCase().includes(kw));

  if (!visible.length) {
    els.colFilterList.innerHTML = `<div class="muted-text" style="padding:10px 4px;">無符合的事業單位</div>`;
    els.colFilterSelectAll.checked = false;
    return;
  }

  els.colFilterSelectAll.checked = visible.every(([name]) => columnFilterDraft.has(name));
  els.colFilterList.innerHTML = visible
    .map(([name, count]) => {
      const checked = columnFilterDraft.has(name) ? "checked" : "";
      return `
        <div class="col-filter-item">
          <input type="checkbox" class="col-filter-cb" value="${escapeHtml(name)}" ${checked} />
          <span class="col-filter-name" data-name="${escapeHtml(name)}" title="點擊僅顯示此事業單位">${escapeHtml(name)}</span>
          <em class="col-filter-count">(${count})</em>
          <button type="button" class="col-filter-solo-btn" data-name="${escapeHtml(name)}">單獨</button>
        </div>
      `;
    })
    .join("");

  els.colFilterList.querySelectorAll(".col-filter-cb").forEach((cb) => {
    cb.addEventListener("change", () => {
      if (cb.checked) columnFilterDraft.add(cb.value);
      else columnFilterDraft.delete(cb.value);
      els.colFilterSelectAll.checked = visible.every(([name]) => columnFilterDraft.has(name));
      commitColumnFilterDraft();
    });
  });

  const selectSolo = (name) => {
    columnFilterDraft = new Set([name]);
    renderColumnFilterList();
    commitColumnFilterDraft();
  };

  els.colFilterList.querySelectorAll(".col-filter-name, .col-filter-solo-btn").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      selectSolo(el.dataset.name);
    });
  });
}

function commitColumnFilterDraft() {
  if (!state.activeFilterTable) return;
  if (columnFilterDraft.size === columnFilterEntries.length) {
    state.entityFilters[state.activeFilterTable] = null;
  } else {
    state.entityFilters[state.activeFilterTable] = new Set(columnFilterDraft);
  }
  applyTableFilterByKey(state.activeFilterTable);
  updateFilterButtonStates();
}

function applyTableFilterByKey(tableKey) {
  if (tableKey === "ems") applyLocalFilters();
  else if (tableKey === "noise") applyNoiseCaseFilter();
  else if (tableKey === "waste") applyWasteCaseFilter();
}

function updateFilterButtonStates() {
  els.colFilterBtns.forEach((btn) => {
    const key = btn.dataset.filterTable;
    btn.classList.toggle("active", Boolean(state.entityFilters[key]));
  });
}

function closeColumnFilter() {
  els.colFilterPopover.classList.add("hidden");
  state.activeFilterTable = null;
}
