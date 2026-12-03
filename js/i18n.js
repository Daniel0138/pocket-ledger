/* Translations. Add a language by adding a dictionary with the same keys. */

export const LANGS = { en: "English", pt: "Português (Brasil)" };

const en = {
  "tab.home": "Home", "tab.expenses": "Expenses", "tab.reports": "Reports", "tab.settings": "Settings", "tab.add": "Add expense", "tab.nav": "Sections",
  "nav.prev": "Previous", "nav.next": "Next",

  "cat.food": "Food", "cat.groceries": "Groceries", "cat.transport": "Transport", "cat.housing": "Housing",
  "cat.bills": "Bills", "cat.health": "Health", "cat.fun": "Fun", "cat.shopping": "Shopping",
  "cat.travel": "Travel", "cat.other": "Other",
  "method.card": "Card", "method.cash": "Cash", "method.transfer": "Pix / Transfer", "method.other": "Other",

  "action.addExpense": "Add expense", "action.change": "Change", "action.setBudget": "Set budget",
  "action.seeReports": "See report", "action.seeAll": "See all", "action.saveChanges": "Save changes",
  "action.undo": "Undo", "action.save": "Save", "action.close": "Close",

  "count.one": "1 expense", "count.many": "{n} expenses", "count.none": "Nothing recorded yet",
  "cmp.same": "about the same as {label}", "cmp.more": "{pct}% more than {label}", "cmp.less": "{pct}% less than {label}",
  "cmp.samePoint": "this point in {month}", "cmp.lastWeek": "last week", "cmp.lastWeekSoFar": "this point last week",
  "day.today": "Today", "day.yesterday": "Yesterday",

  "welcome.title": "Welcome to Pocket Ledger",
  "welcome.body": "Record what you spend and see where your money goes. Everything stays on this phone.",

  "home.spentIn": "Spent in {month}", "home.highlights": "Highlights", "home.whereItWent": "Where it went",
  "home.recent": "Recent", "home.recentEmpty": "Nothing recorded in {month} yet.",
  "cats.empty": "Your spending by category shows up here.",

  "budget.left": "{amount} left of {budget}", "budget.over": "{amount} over your {budget} budget",
  "budget.perDay": "You can spend about {amount} a day for the rest of the month.",
  "budget.none": "No monthly budget", "budget.catLeft": "{amount} left of {budget}", "budget.catOver": "{amount} over the {budget} budget",

  "expenses.search": "Search notes or categories", "expenses.filter": "Filter by category", "expenses.all": "All",
  "expenses.noMatch": "No expenses in {month} match.", "expenses.firstOne": "No expenses yet. Tap + to record your first one.",
  "expenses.noneInMonth": "Nothing recorded in {month}.",

  "reports.period": "Report period", "reports.week": "Week", "reports.month": "Month", "reports.year": "Year",
  "reports.spentThisWeek": "Spent this week", "reports.spentInWeek": "Spent that week",
  "reports.last8weeks": "Last 8 weeks", "reports.top5": "Biggest expenses", "reports.spentInYear": "Spent in {year}",
  "reports.trends": "Categories over the year", "reports.trendsHint": "Each bar is one month, January to December.",

  "chart.avg": "avg", "chart.budget": "budget", "chart.tapHint": "Tap a bar to see the amount",

  "stats.dailyAvg": "Daily average", "stats.biggestDay": "Biggest day", "stats.biggestExpense": "Biggest expense",
  "stats.noSpendDays": "No-spend days", "stats.avgPerDay": "{amount} a day on average", "stats.avgPerMonth": "{amount} a month on average",
  "stats.highestMonth": "Highest month", "stats.lowestMonth": "Lowest month", "stats.topCategory": "Top category",

  "ins.pace.title": "On track for", "ins.pace.detail": "About {amount} by the end of the month.",
  "ins.pace.under": "That's {amount} under your budget.", "ins.pace.over": "That's {amount} over your budget.",
  "ins.catBudget.title": "Category budgets", "ins.catBudget.near": "{cat} has used {pct}% of its budget.",
  "ins.catBudget.over": "{cat} is at {pct}% of its budget.",
  "ins.biggest.title": "Biggest expense", "ins.biggest.detail": "{what}: {amount} on {date}",
  "ins.topCat.title": "Top category", "ins.topCat.detail": "{cat} is {pct}% of your spending ({amount}).",
  "ins.change.title": "Biggest change from {month}", "ins.change.more": "{amount} more on {cat}.", "ins.change.less": "{amount} less on {cat}.",
  "ins.frequent.title": "Most frequent", "ins.frequent.detail": "{what}: {n} times, {amount} in total.",
  "ins.weekday.title": "Biggest spending day", "ins.weekday.detail": "{day}: {amount} ({pct}% of the month).",
  "ins.noSpend.title": "No-spend days", "ins.noSpend.soFar": "{n} of {days} days so far without spending.",
  "ins.noSpend.month": "{n} of {days} days without spending.",

  "settings.preferences": "Preferences", "settings.language": "Language", "settings.currency": "Currency",
  "settings.monthlyBudget": "Monthly budget", "settings.noBudget": "None", "settings.weekStart": "Week starts on",
  "settings.categories": "Categories", "settings.categoriesHint": "Tap a category to rename it, change its color or give it a budget.",
  "settings.catBudget": "Budget {amount}", "settings.noCatBudget": "No budget", "settings.addCategory": "Add category",
  "settings.yourData": "Your data",
  "settings.dataHint": "Your expenses are stored only on this phone. Back them up now and then, so clearing your browser or changing phones doesn't mean starting over.",
  "settings.savedOne": "1 expense saved.", "settings.savedMany": "{n} expenses saved.", "settings.lastBackup": "Last backup: {date}.",
  "settings.never": "never", "settings.backup": "Back up data (.json)", "settings.csv": "Export spreadsheet (.csv)",
  "settings.restore": "Restore from a backup", "settings.startOver": "Start over", "settings.wipe": "Delete all data",
  "settings.wipeConfirmOne": "Tap again to delete 1 expense for good", "settings.wipeConfirmMany": "Tap again to delete {n} expenses for good",
  "settings.storageSafe": "Storage is protected from automatic clearing.",
  "settings.storageRisk": "Your browser may clear storage if the phone runs low on space. Keep a backup.",

  "sheet.addTitle": "Add expense", "sheet.editTitle": "Edit expense", "sheet.amount": "Amount", "sheet.category": "Category",
  "sheet.note": "What was it?", "sheet.notePh": "Lunch, bus fare, phone bill…", "sheet.date": "Date", "sheet.method": "Paid with",
  "sheet.deleteExpense": "Delete expense", "sheet.newCategory": "New",
  "sheet.newCategoryTitle": "New category", "sheet.editCategory": "Edit category", "sheet.catName": "Name",
  "sheet.catNamePh": "Pets, Kids, Gym…", "sheet.catColor": "Color", "sheet.color": "Color {n}",
  "sheet.catBudget": "Monthly budget for this category", "sheet.catBudgetPh": "Optional",
  "sheet.deleteCategory": "Delete category",
  "sheet.deleteConfirmOne": "Tap again: 1 expense moves to Other", "sheet.deleteConfirmMany": "Tap again: {n} expenses move to Other",
  "sheet.deleteConfirmEmpty": "Tap again to delete",
  "sheet.otherNote": "Other can't be deleted. Expenses from deleted categories move here.",

  "err.amount": "Enter an amount above zero, like 12.50.", "err.tooLarge": "That amount is too large. Check for extra digits.",
  "err.date": "Pick a date for this expense.", "err.catName": "Give the category a name.",
  "err.catExists": "You already have a category called {name}.",

  "toast.saveFailed": "Couldn't save. Your phone may be low on storage.", "toast.added": "Added {amount} · {cat}",
  "toast.saved": "Changes saved", "toast.deleted": "Deleted {what}", "toast.budgetSaved": "Monthly budget set to {amount}",
  "toast.budgetRemoved": "Monthly budget removed", "toast.wiped": "All data deleted",
  "toast.catAdded": "Added {name}", "toast.catSaved": "Saved {name}", "toast.catDeleted": "Deleted {name}",
  "toast.backupDone": "Backup created", "toast.csvDone": "Spreadsheet exported", "toast.nothingToExport": "There are no expenses to export yet.",
  "toast.notBackup": "That file isn't a Pocket Ledger backup.", "toast.restoredOne": "Restored 1 expense",
  "toast.restoredMany": "Restored {n} expenses", "toast.restoredNone": "Everything in that backup is already here.",

  "csv.date": "Date", "csv.category": "Category", "csv.note": "Note", "csv.method": "Paid with", "csv.amount": "Amount", "csv.currency": "Currency",

  "install.android": "Install Pocket Ledger to open it from your home screen and use it offline.",
  "install.ios": "Install on your iPhone: tap Share in Safari, then Add to Home Screen.",
  "install.install": "Install", "install.notNow": "Not now",
  "update.text": "A new version of Pocket Ledger is ready.", "update.reload": "Reload",

  "aria.editExpense": "{what}, {amount}. Edit", "aria.showCategory": "Show {cat} expenses",
  "aria.backToThisMonth": "{month}. Tap to go back to this month",
  "aria.weekChart": "Spending per day this week", "aria.weeksChart": "Spending per week for the last 8 weeks",
  "aria.monthChart": "Spending per day this month", "aria.yearChart": "Spending per month this year",
};

const pt = {
  "tab.home": "Início", "tab.expenses": "Gastos", "tab.reports": "Relatórios", "tab.settings": "Ajustes", "tab.add": "Adicionar gasto", "tab.nav": "Seções",
  "nav.prev": "Anterior", "nav.next": "Próximo",

  "cat.food": "Alimentação", "cat.groceries": "Mercado", "cat.transport": "Transporte", "cat.housing": "Moradia",
  "cat.bills": "Contas", "cat.health": "Saúde", "cat.fun": "Lazer", "cat.shopping": "Compras",
  "cat.travel": "Viagem", "cat.other": "Outros",
  "method.card": "Cartão", "method.cash": "Dinheiro", "method.transfer": "Pix / Transferência", "method.other": "Outro",

  "action.addExpense": "Adicionar gasto", "action.change": "Alterar", "action.setBudget": "Definir orçamento",
  "action.seeReports": "Ver relatório", "action.seeAll": "Ver todos", "action.saveChanges": "Salvar alterações",
  "action.undo": "Desfazer", "action.save": "Salvar", "action.close": "Fechar",

  "count.one": "1 gasto", "count.many": "{n} gastos", "count.none": "Nenhum gasto ainda",
  "cmp.same": "praticamente igual a {label}", "cmp.more": "{pct}% a mais que {label}", "cmp.less": "{pct}% a menos que {label}",
  "cmp.samePoint": "o mesmo ponto de {month}", "cmp.lastWeek": "a semana passada", "cmp.lastWeekSoFar": "o mesmo ponto da semana passada",
  "day.today": "Hoje", "day.yesterday": "Ontem",

  "welcome.title": "Bem-vindo ao Pocket Ledger",
  "welcome.body": "Registre o que você gasta e veja para onde vai o seu dinheiro. Tudo fica salvo neste celular.",

  "home.spentIn": "Gasto em {month}", "home.highlights": "Destaques", "home.whereItWent": "Para onde foi",
  "home.recent": "Recentes", "home.recentEmpty": "Nenhum gasto em {month} ainda.",
  "cats.empty": "Seus gastos por categoria aparecem aqui.",

  "budget.left": "Restam {amount} de {budget}", "budget.over": "{amount} acima do orçamento de {budget}",
  "budget.perDay": "Você pode gastar cerca de {amount} por dia até o fim do mês.",
  "budget.none": "Sem orçamento mensal", "budget.catLeft": "Restam {amount} de {budget}", "budget.catOver": "{amount} acima do orçamento de {budget}",

  "expenses.search": "Buscar por descrição ou categoria", "expenses.filter": "Filtrar por categoria", "expenses.all": "Todos",
  "expenses.noMatch": "Nenhum gasto de {month} corresponde à busca.", "expenses.firstOne": "Nenhum gasto ainda. Toque em + para registrar o primeiro.",
  "expenses.noneInMonth": "Nenhum gasto registrado em {month}.",

  "reports.period": "Período do relatório", "reports.week": "Semana", "reports.month": "Mês", "reports.year": "Ano",
  "reports.spentThisWeek": "Gasto nesta semana", "reports.spentInWeek": "Gasto nessa semana",
  "reports.last8weeks": "Últimas 8 semanas", "reports.top5": "Maiores gastos", "reports.spentInYear": "Gasto em {year}",
  "reports.trends": "Categorias ao longo do ano", "reports.trendsHint": "Cada barra é um mês, de janeiro a dezembro.",

  "chart.avg": "média", "chart.budget": "orçamento", "chart.tapHint": "Toque em uma barra para ver o valor",

  "stats.dailyAvg": "Média por dia", "stats.biggestDay": "Dia com mais gastos", "stats.biggestExpense": "Maior gasto",
  "stats.noSpendDays": "Dias sem gastos", "stats.avgPerDay": "Média de {amount} por dia", "stats.avgPerMonth": "Média de {amount} por mês",
  "stats.highestMonth": "Mês mais caro", "stats.lowestMonth": "Mês mais barato", "stats.topCategory": "Categoria principal",

  "ins.pace.title": "Previsão do mês", "ins.pace.detail": "Cerca de {amount} até o fim do mês.",
  "ins.pace.under": "São {amount} abaixo do seu orçamento.", "ins.pace.over": "São {amount} acima do seu orçamento.",
  "ins.catBudget.title": "Orçamentos por categoria", "ins.catBudget.near": "{cat} já usou {pct}% do orçamento.",
  "ins.catBudget.over": "{cat} está em {pct}% do orçamento.",
  "ins.biggest.title": "Maior gasto", "ins.biggest.detail": "{what}: {amount} em {date}",
  "ins.topCat.title": "Categoria principal", "ins.topCat.detail": "{cat} é {pct}% dos seus gastos ({amount}).",
  "ins.change.title": "Maior mudança em relação a {month}", "ins.change.more": "{amount} a mais em {cat}.", "ins.change.less": "{amount} a menos em {cat}.",
  "ins.frequent.title": "Mais frequente", "ins.frequent.detail": "{what}: {n} vezes, {amount} no total.",
  "ins.weekday.title": "Dia da semana com mais gastos", "ins.weekday.detail": "{day}: {amount} ({pct}% do mês).",
  "ins.noSpend.title": "Dias sem gastos", "ins.noSpend.soFar": "{n} de {days} dias até agora sem gastar.",
  "ins.noSpend.month": "{n} de {days} dias sem gastar.",

  "settings.preferences": "Preferências", "settings.language": "Idioma", "settings.currency": "Moeda",
  "settings.monthlyBudget": "Orçamento mensal", "settings.noBudget": "Nenhum", "settings.weekStart": "A semana começa no(a)",
  "settings.categories": "Categorias", "settings.categoriesHint": "Toque em uma categoria para renomear, mudar a cor ou definir um orçamento.",
  "settings.catBudget": "Orçamento {amount}", "settings.noCatBudget": "Sem orçamento", "settings.addCategory": "Adicionar categoria",
  "settings.yourData": "Seus dados",
  "settings.dataHint": "Seus gastos ficam salvos apenas neste celular. Faça um backup de vez em quando para não perder tudo se limpar o navegador ou trocar de celular.",
  "settings.savedOne": "1 gasto salvo.", "settings.savedMany": "{n} gastos salvos.", "settings.lastBackup": "Último backup: {date}.",
  "settings.never": "nunca", "settings.backup": "Fazer backup (.json)", "settings.csv": "Exportar planilha (.csv)",
  "settings.restore": "Restaurar um backup", "settings.startOver": "Recomeçar", "settings.wipe": "Apagar todos os dados",
  "settings.wipeConfirmOne": "Toque de novo para apagar 1 gasto de vez", "settings.wipeConfirmMany": "Toque de novo para apagar {n} gastos de vez",
  "settings.storageSafe": "O armazenamento está protegido contra limpeza automática.",
  "settings.storageRisk": "O navegador pode apagar os dados se o celular ficar sem espaço. Mantenha um backup.",

  "sheet.addTitle": "Adicionar gasto", "sheet.editTitle": "Editar gasto", "sheet.amount": "Valor", "sheet.category": "Categoria",
  "sheet.note": "O que foi?", "sheet.notePh": "Almoço, ônibus, conta de luz…", "sheet.date": "Data", "sheet.method": "Pago com",
  "sheet.deleteExpense": "Apagar gasto", "sheet.newCategory": "Nova",
  "sheet.newCategoryTitle": "Nova categoria", "sheet.editCategory": "Editar categoria", "sheet.catName": "Nome",
  "sheet.catNamePh": "Pets, Filhos, Academia…", "sheet.catColor": "Cor", "sheet.color": "Cor {n}",
  "sheet.catBudget": "Orçamento mensal desta categoria", "sheet.catBudgetPh": "Opcional",
  "sheet.deleteCategory": "Apagar categoria",
  "sheet.deleteConfirmOne": "Toque de novo: 1 gasto vai para Outros", "sheet.deleteConfirmMany": "Toque de novo: {n} gastos vão para Outros",
  "sheet.deleteConfirmEmpty": "Toque de novo para apagar",
  "sheet.otherNote": "Outros não pode ser apagada. Gastos de categorias apagadas vêm para cá.",

  "err.amount": "Digite um valor maior que zero, como 12,50.", "err.tooLarge": "Esse valor é grande demais. Confira se há dígitos a mais.",
  "err.date": "Escolha uma data para este gasto.", "err.catName": "Dê um nome à categoria.",
  "err.catExists": "Você já tem uma categoria chamada {name}.",

  "toast.saveFailed": "Não foi possível salvar. O celular pode estar sem espaço.", "toast.added": "Adicionado: {amount} · {cat}",
  "toast.saved": "Alterações salvas", "toast.deleted": "Apagado: {what}", "toast.budgetSaved": "Orçamento mensal: {amount}",
  "toast.budgetRemoved": "Orçamento mensal removido", "toast.wiped": "Todos os dados foram apagados",
  "toast.catAdded": "{name} adicionada", "toast.catSaved": "{name} salva", "toast.catDeleted": "{name} apagada",
  "toast.backupDone": "Backup criado", "toast.csvDone": "Planilha exportada", "toast.nothingToExport": "Ainda não há gastos para exportar.",
  "toast.notBackup": "Esse arquivo não é um backup do Pocket Ledger.", "toast.restoredOne": "1 gasto restaurado",
  "toast.restoredMany": "{n} gastos restaurados", "toast.restoredNone": "Tudo desse backup já está aqui.",

  "csv.date": "Data", "csv.category": "Categoria", "csv.note": "Descrição", "csv.method": "Pago com", "csv.amount": "Valor", "csv.currency": "Moeda",

  "install.android": "Instale o Pocket Ledger para abrir pela tela inicial e usar sem internet.",
  "install.ios": "Instale no iPhone: toque em Compartilhar no Safari e depois em Adicionar à Tela de Início.",
  "install.install": "Instalar", "install.notNow": "Agora não",
  "update.text": "Uma nova versão do Pocket Ledger está pronta.", "update.reload": "Atualizar",

  "aria.editExpense": "{what}, {amount}. Editar", "aria.showCategory": "Mostrar gastos de {cat}",
  "aria.backToThisMonth": "{month}. Toque para voltar a este mês",
  "aria.weekChart": "Gastos por dia nesta semana", "aria.weeksChart": "Gastos por semana nas últimas 8 semanas",
  "aria.monthChart": "Gastos por dia neste mês", "aria.yearChart": "Gastos por mês neste ano",
};

const DICTS = { en, pt };
let lang = "en";

export function setLang(l) {
  lang = DICTS[l] ? l : "en";
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
}
export const getLang = () => lang;

/* Locale used for dates and money. English keeps the phone's own English variant (en-GB, en-US…). */
export function locale() {
  if (lang === "pt") return "pt-BR";
  const nav = navigator.language || "en-US";
  return nav.toLowerCase().startsWith("en") ? nav : "en-US";
}

export function t(key, vars) {
  let s = DICTS[lang][key] ?? en[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
  return s;
}

/* Fill static markup: data-i18n (text), data-i18n-ph (placeholder), data-i18n-aria (aria-label). */
export function applyStatic(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((e) => { e.textContent = t(e.dataset.i18n); });
  root.querySelectorAll("[data-i18n-ph]").forEach((e) => { e.placeholder = t(e.dataset.i18nPh); });
  root.querySelectorAll("[data-i18n-aria]").forEach((e) => { e.setAttribute("aria-label", t(e.dataset.i18nAria)); });
  document.title = "Pocket Ledger";
}

export const _dicts = DICTS; // used by the key check in tests
