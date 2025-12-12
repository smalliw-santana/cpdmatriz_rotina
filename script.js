/* Rotina Noturna - CPD
   - Persistência: localStorage
   - Cálculo automático de duração (start/end)
*/

const STORAGE_KEY = "rotina_noturna_v1";

const FILIAIS = [
  "1-9","2-7","3-5","4-3","5-1","6-0","7-8","8-6","9-4","10-8","11-6","12-4",
  "17-5","18-3","19-1","24-8","27-2","28-0","31-0","32-9","33-7","36-1","37-0",
  "38-8","40-0","41-8","42-6","44-2","47-7","48-5","49-3","50-7","54-0"
];

const RESTAURANTES = ["45-0","49-3","75-2","85-0","88-4","90-6","91-4"];

const IMPORT_ROWS = [
  { cod:"1-9",  nome:"CONDOR" },
  { cod:"2-7",  nome:"A.CACELA" },
  { cod:"3-5",  nome:"DOCA" },
  { cod:"4-3",  nome:"OBIDOS" },
  { cod:"5-1",  nome:"CASTANHEIRA" },
  { cod:"6-0",  nome:"MGZ CASTANHEIRA" },
  { cod:"7-8",  nome:"P.BRASIL" },
  { cod:"8-6",  nome:"B.CAMPOS 24hs" },
  { cod:"9-4",  nome:"HUMAITA" },
  { cod:"10-8", nome:"CASTANHAL 24hs" },
  { cod:"11-6", nome:"ICOARACI" },
  { cod:"12-4", nome:"BR 24hs" },
  { cod:"17-5", nome:"CANUDOS" },
  { cod:"18-3", nome:"C.NOVA 24hs" },
  { cod:"19-1", nome:"MGZ CASTANHAL" },
  { cod:"24-8", nome:"QUINTINO" },
  { cod:"27-2", nome:"PEDREIRA" },
  { cod:"28-0", nome:"INDEPEND. 24hs" },
  { cod:"31-0", nome:"BARCARENA" },
  { cod:"32-9", nome:"MARABA" },
  { cod:"33-7", nome:"A.MONTENEGRO" },
  { cod:"36-1", nome:"PARAGOMINAS" },
  { cod:"37-0", nome:"CAPANEMA" },
  { cod:"38-8", nome:"ABAETETUBA" },
  { cod:"40-0", nome:"MARAMBAIA" },
  { cod:"41-8", nome:"MGZ CASA" },
  { cod:"42-6", nome:"SALINAS" },
  { cod:"44-2", nome:"GUAMÁ" },
  { cod:"47-7", nome:"14 DE MARCO" },
  { cod:"48-5", nome:"SAO FRANCISCO" },
  { cod:"49-3", nome:"JERONIMOS REST" },
  { cod:"50-7", nome:"ESTRELA" },
  { cod:"54-0", nome:"DUQUE 24hs" },
];

const TASKS = [
  { id:"carteira_pedidos",  name:"Carteira de pedidos", hint:"Executar e registrar tempo." },
  { id:"fechamento_diario", name:"Fechamento diário",   hint:"Executar e registrar tempo." },
  { id:"fechamento_semanal",name:"Fechamento semanal",  hint:"Executar e registrar tempo." },
  { id:"fechamento_mensal", name:"Fechamento mensal",   hint:"Executar e registrar tempo." },
  { id:"help_tipos",        name:"Help de tipos",       hint:"Executar e registrar tempo." },
  { id:"help_produtos",     name:"Help de produtos",    hint:"Executar e registrar tempo." },
  { id:"help_linhas",       name:"01 - Help de linhas", hint:"Executar e registrar tempo." },
  { id:"help_item",         name:"02 - Help de item",   hint:"Executar e registrar tempo." },
];

const EXTRAS = [
  { id:"import_m", name:"Importação do arquivo (M)", hint:"Toda segunda-feira." },
  { id:"import_b", name:"Importação do arquivo (B)", hint:"Todos os dias exceto aos domingos." },
  { id:"exclusao_estoque", name:"Exclusão de registro de estoque", hint:"Regras: todos os dias e sábado (listas distintas)." },
  { id:"import_nfce", name:"Importação NFC-e", hint:"Importação por lojas e registro de ocorrências." },
];

const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

function pad2(n){ return String(n).padStart(2,"0"); }

function secondsToHMS(total){
  if (!Number.isFinite(total) || total < 0) return "00:00:00";
  const h = Math.floor(total/3600);
  const m = Math.floor((total%3600)/60);
  const s = Math.floor(total%60);
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

function calcDuration(startISO, endISO){
  if (!startISO || !endISO) return "";
  const start = new Date(startISO);
  const end = new Date(endISO);
  const diff = Math.floor((end - start) / 1000);
  if (!Number.isFinite(diff) || diff < 0) return "";
  return secondsToHMS(diff);
}

function nowISOForInput(){
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = pad2(d.getMonth()+1);
  const dd = pad2(d.getDate());
  const hh = pad2(d.getHours());
  const mi = pad2(d.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

function loadState(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  }catch{
    return {};
  }
}

function saveState(state){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();

function ensure(path, fallback){
  const parts = path.split(".");
  let cur = state;
  for (let i=0; i<parts.length; i++){
    const k = parts[i];
    if (cur[k] == null) cur[k] = (i === parts.length-1) ? fallback : {};
    cur = cur[k];
  }
  return cur;
}

function renderChips(){
  $$('[data-list="filiais"]').forEach(container => {
    container.innerHTML = "";
    FILIAIS.forEach(code => container.appendChild(makeChip("filiais", code)));
  });

  $$('[data-list="restaurantes"]').forEach(container => {
    container.innerHTML = "";
    RESTAURANTES.forEach(code => container.appendChild(makeChip("restaurantes", code)));
  });

  function makeChip(kind, code){
    const div = document.createElement("div");
    div.className = "chip";
    const id = `${kind}_${code}`.replaceAll(".","_");

    const input = document.createElement("input");
    input.type = "checkbox";
    input.id = id;

    const label = document.createElement("label");
    label.setAttribute("for", id);
    label.textContent = code;

    div.appendChild(input);
    div.appendChild(label);
    return div;
  }
}

function renderImportTable(){
  const tbody = $("#importRows");
  tbody.innerHTML = "";

  IMPORT_ROWS.forEach(row => {
    const tr = document.createElement("tr");

    const tdFilial = document.createElement("td");
    tdFilial.textContent = `${row.cod} ${row.nome}`;
    tr.appendChild(tdFilial);

    const tdNFCE = document.createElement("td");
    tdNFCE.appendChild(makeCB(`import.${row.cod}.nfce`));
    tr.appendChild(tdNFCE);

    const tdPDF = document.createElement("td");
    tdPDF.appendChild(makeCB(`import.${row.cod}.pdf`));
    tr.appendChild(tdPDF);

    const tdRMS = document.createElement("td");
    tdRMS.appendChild(makeCB(`import.${row.cod}.rms`));
    tr.appendChild(tdRMS);

    const tdOcc = document.createElement("td");
    const ta = document.createElement("textarea");
    ta.placeholder = "Ocorrências desta filial…";
    ta.value = ensure(`import.${row.cod}.occ`, "");
    ta.addEventListener("input", () => {
      state.import[row.cod].occ = ta.value;
      saveState(state);
    });
    tdOcc.appendChild(ta);
    tr.appendChild(tdOcc);

    tbody.appendChild(tr);
  });

  function makeCB(path){
    const cb = document.createElement("input");
    cb.type = "checkbox";
    const [_, cod, key] = path.split(".");
    ensure(`import.${cod}`, {});
    cb.checked = !!ensure(`import.${cod}.${key}`, false);
    cb.addEventListener("change", () => {
      state.import[cod][key] = cb.checked;
      saveState(state);
    });
    return cb;
  }
}

function renderTaskCards(list, mountId, prefix){
  const mount = document.getElementById(mountId);
  mount.innerHTML = "";

  list.forEach(t => {
    const wrap = document.createElement("div");
    wrap.className = "task";

    const top = document.createElement("div");
    top.className = "task__top";

    const left = document.createElement("div");
    const name = document.createElement("div");
    name.className = "task__name";
    name.textContent = t.name;
    const hint = document.createElement("div");
    hint.className = "task__hint";
    hint.textContent = t.hint;

    left.appendChild(name);
    left.appendChild(hint);

    const done = document.createElement("input");
    done.type = "checkbox";
    ensure(`${prefix}.${t.id}`, {});
    done.checked = !!ensure(`${prefix}.${t.id}.done`, false);
    done.addEventListener("change", () => {
      state[prefix][t.id].done = done.checked;
      saveState(state);
    });

    top.appendChild(left);
    top.appendChild(done);
    wrap.appendChild(top);

    wrap.appendChild(makeRow("Início", `${prefix}.${t.id}.start`));
    wrap.appendChild(makeRow("Fim", `${prefix}.${t.id}.end`));
    wrap.appendChild(makeDuration(`${prefix}.${t.id}`));

    mount.appendChild(wrap);
  });

  function makeRow(labelText, path){
    const row = document.createElement("div");
    row.className = "task__row";
    const label = document.createElement("label");
    label.textContent = labelText;

    const input = document.createElement("input");
    input.type = "datetime-local";
    input.value = ensure(path, "");
    input.addEventListener("input", () => {
      const [p, id, field] = path.split(".");
      state[p][id][field] = input.value;
      const dur = calcDuration(state[p][id].start, state[p][id].end);
      state[p][id].duration = dur;
      saveState(state);
      updateDurationInDOM(row.parentElement, dur);
    });

    row.appendChild(label);
    row.appendChild(input);
    return row;
  }

  function makeDuration(basePath){
    const row = document.createElement("div");
    row.className = "task__row";
    const label = document.createElement("label");
    label.textContent = "Tempo";
    const input = document.createElement("input");
    input.type = "text";
    input.readOnly = true;

    const dur = ensure(`${basePath}.duration`, "");
    input.value = dur || "00:00:00";

    row.appendChild(label);
    row.appendChild(input);
    row.dataset.duration = "1";
    return row;
  }

  function updateDurationInDOM(taskEl, dur){
    const durationRow = taskEl.querySelector('[data-duration="1"] input[type="text"]');
    if (durationRow) durationRow.value = dur || "00:00:00";
  }
}

function bindBlocks(){
  $("#docDate").value = ensure("header.date", "");
  $("#responsavel").value = ensure("header.responsavel", "");

  $("#docDate").addEventListener("input", (e) => {
    state.header.date = e.target.value;
    saveState(state);
  });
  $("#responsavel").addEventListener("input", (e) => {
    state.header.responsavel = e.target.value;
    saveState(state);
  });

  $$(".card").forEach(card => {
    const block = card.dataset.block;
    if (!block) return;

    ensure(`blocks.${block}`, {});

    const notes = card.querySelector('textarea[data-field="notes"]');
    if (notes){
      notes.value = ensure(`blocks.${block}.notes`, "");
      notes.addEventListener("input", () => {
        state.blocks[block].notes = notes.value;
        saveState(state);
      });
    }

    const start = card.querySelector('input[data-field="start"]:not([data-sub])');
    const end = card.querySelector('input[data-field="end"]:not([data-sub])');
    const dur = card.querySelector('input[data-field="duration"]:not([data-sub])');

    if (start){
      start.value = ensure(`blocks.${block}.start`, "");
      start.addEventListener("input", () => onTimeChange(block, start, end, dur));
    }
    if (end){
      end.value = ensure(`blocks.${block}.end`, "");
      end.addEventListener("input", () => onTimeChange(block, start, end, dur));
    }
    if (dur){
      dur.value = ensure(`blocks.${block}.duration`, "") || "00:00:00";
    }

    const alterados = card.querySelector('input[data-field="alterados"]');
    if (alterados){
      alterados.checked = !!ensure(`blocks.${block}.alterados`, false);
      alterados.addEventListener("change", () => {
        state.blocks[block].alterados = alterados.checked;
        saveState(state);
      });
    }
    const geral = card.querySelector('input[data-field="geral"]');
    if (geral){
      geral.checked = !!ensure(`blocks.${block}.geral`, false);
      geral.addEventListener("change", () => {
        state.blocks[block].geral = geral.checked;
        saveState(state);
      });
    }

    $$('input[data-sub][data-field="start"], input[data-sub][data-field="end"]').forEach(inp => {
      const sub = inp.dataset.sub;
      const field = inp.dataset.field;
      ensure(`blocks.${block}.${sub}`, {});
      inp.value = ensure(`blocks.${block}.${sub}.${field}`, "");
      inp.addEventListener("input", () => {
        state.blocks[block][sub][field] = inp.value;
        const d = calcDuration(state.blocks[block][sub].start, state.blocks[block][sub].end);
        state.blocks[block][sub].duration = d;
        saveState(state);
        const out = card.querySelector(`input[data-sub="${sub}"][data-field="duration"]`);
        if (out) out.value = d || "00:00:00";
      });
    });

    card.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;

      const action = btn.dataset.action;
      const sub = btn.dataset.sub || null;

      if (sub){
        const s = card.querySelector(`input[data-sub="${sub}"][data-field="start"]`);
        const f = card.querySelector(`input[data-sub="${sub}"][data-field="end"]`);
        const d = card.querySelector(`input[data-sub="${sub}"][data-field="duration"]`);
        handleAction(`blocks.${block}.${sub}`, action, s, f, d);
      } else {
        handleAction(`blocks.${block}`, action, start, end, dur);
      }
    });

    bindChips(card, block);
  });

  function onTimeChange(block, startEl, endEl, durEl){
    state.blocks[block].start = startEl?.value || "";
    state.blocks[block].end = endEl?.value || "";
    const d = calcDuration(state.blocks[block].start, state.blocks[block].end);
    state.blocks[block].duration = d;
    if (durEl) durEl.value = d || "00:00:00";
    saveState(state);
  }

  function handleAction(path, action, startEl, endEl, durEl){
    const parts = path.split(".");
    let obj = state;
    for (const p of parts){
      obj = obj[p];
    }

    if (action === "startNow" && startEl){
      startEl.value = nowISOForInput();
      obj.start = startEl.value;
    }
    if (action === "endNow" && endEl){
      endEl.value = nowISOForInput();
      obj.end = endEl.value;
    }
    if (action === "clearTimes"){
      if (startEl) startEl.value = "";
      if (endEl) endEl.value = "";
      obj.start = "";
      obj.end = "";
    }

    const d = calcDuration(obj.start, obj.end);
    obj.duration = d;
    if (durEl) durEl.value = d || "00:00:00";
    saveState(state);
  }

  function bindChips(card, block){
    const filialChips = $$('[data-list="filiais"] .chip input', card);
    if (filialChips.length){
      ensure(`blocks.${block}.filiais`, {});
      filialChips.forEach((cb, idx) => {
        const code = FILIAIS[idx];
        cb.checked = !!ensure(`blocks.${block}.filiais.${code}`, false);
        cb.addEventListener("change", () => {
          state.blocks[block].filiais[code] = cb.checked;
          saveState(state);
        });
      });
    }

    const restChips = $$('[data-list="restaurantes"] .chip input', card);
    if (restChips.length){
      ensure(`blocks.${block}.restaurantes`, {});
      restChips.forEach((cb, idx) => {
        const code = RESTAURANTES[idx];
        cb.checked = !!ensure(`blocks.${block}.restaurantes.${code}`, false);
        cb.addEventListener("change", () => {
          state.blocks[block].restaurantes[code] = cb.checked;
          saveState(state);
        });
      });
    }
  }
}

function bindReset(){
  $("#resetAll").addEventListener("click", () => {
    const ok = confirm("Zerar todos os dados salvos nesta máquina/navegador?");
    if (!ok) return;
    localStorage.removeItem(STORAGE_KEY);
    state = {};
    location.reload();
  });
}

function boot(){
  ensure("header", {});
  ensure("blocks", {});
  ensure("import", {});
  ensure("tasks", {});
  ensure("extras", {});

  renderChips();
  renderImportTable();
  renderTaskCards(TASKS, "taskGrid", "tasks");
  renderTaskCards(EXTRAS, "extrasGrid", "extras");

  bindBlocks();
  bindReset();

  if (!state.header.date){
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = pad2(d.getMonth()+1);
    const dd = pad2(d.getDate());
    state.header.date = `${yyyy}-${mm}-${dd}`;
    saveState(state);
    $("#docDate").value = state.header.date;
  }
}

boot();
