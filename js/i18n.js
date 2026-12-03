/* Translations. Add a language by adding a dictionary with the same keys. */

export const LANGS = { en: "English", pt: "Português (Brasil)" };

const en = {
  "tab.home": "Home", "tab.expenses": "Expenses", "tab.reports": "Analytics", "tab.settings": "Settings", "tab.add": "Add expense", "tab.nav": "Sections",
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
  "tab.home": "Início", "tab.expenses": "Gastos", "tab.reports": "Análises", "tab.settings": "Ajustes", "tab.add": "Adicionar gasto", "tab.nav": "Seções",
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

/* v3: income, plan, goals, recurring, health score, lock, reminders. Later keys replace earlier ones. */
Object.assign(en, {
  "tab.activity": "Transactions", "tab.plan": "Plan", "tab.add": "Add", "nav.back": "Back",
  "cat.debt": "Debt payments",
  "entry.expense": "Expense", "entry.income": "Income", "sheet.type": "Expense or income",
  "sheet.addIncome": "Add income", "sheet.editIncome": "Edit income", "sheet.source": "Source", "sheet.deleteIncome": "Delete income",
  "sheet.quick": "Quick add", "action.addIncome": "Add income", "action.manage": "Manage",
  "sheet.debtNote": "Use Debt payments for loans, card bills and installments. It feeds the debt part of your health score.",
  "source.salary": "Salary", "source.freelance": "Freelance", "source.benefits": "Benefits", "source.investments": "Investments",
  "source.gift": "Gift", "source.other": "Other",
  "freq.weekly": "Every week", "freq.monthly": "Every month", "freq.yearly": "Every year",
  "home.income": "Income", "home.left": "Left", "home.comingUp": "Coming up",
  "activity.spent": "{amount} spent", "activity.earned": "{amount} received",
  "reports.incomeLine": "{amount} income",
  "settings.savedOne": "1 entry saved.", "settings.savedMany": "{n} entries saved.",
  "settings.wipeConfirmOne": "Tap again to delete 1 entry for good", "settings.wipeConfirmMany": "Tap again to delete {n} entries for good",
  "settings.dataHint": "Your data is stored only on this phone. Back it up now and then, so clearing your browser or changing phones doesn't mean starting over.",
  "settings.emergencyTarget": "Emergency fund target", "settings.months": "{n} months of spending",
  "settings.security": "App lock", "settings.pinHint": "Ask for a 4-digit PIN when the app opens. It keeps casual eyes out; it doesn't encrypt your data.",
  "settings.pinTurnOn": "Turn on PIN lock", "settings.pinOn": "PIN lock is on. The app locks when opened and after a minute in the background.",
  "settings.pinChange": "Change PIN", "settings.pinOff": "Turn off PIN lock",
  "settings.remindBackup": "Remind me to back up", "settings.remindOff": "Never", "settings.remindDays": "Every {n} days",
  "toast.restoredOne": "Restored 1 entry", "toast.restoredMany": "Restored {n} entries",
  "toast.nothingToExport": "There's nothing to export yet.",
  "toast.addedIncome": "Added {amount} · {cat}",
  "toast.pinOn": "PIN lock turned on", "toast.pinOff": "PIN lock turned off", "toast.pinChanged": "PIN changed",
  "toast.goalAdded": "Goal added: {name}", "toast.goalSaved": "Saved {name}", "toast.goalDeleted": "Deleted {name}",
  "toast.goalIn": "Added {amount} to {name}", "toast.goalOut": "Took {amount} out of {name}",
  "toast.recSaved": "Recurring item saved", "toast.recDeleted": "Recurring item deleted. Past entries stay.",
  "toast.recAddedOne": "Added 1 recurring entry", "toast.recAddedMany": "Added {n} recurring entries",
  "csv.type": "Type",
  "err.goalName": "Give the goal a name.", "err.deadline": "Pick a date in the future, or leave it empty.",
  "err.withdraw": "You can take out up to {amount}.",
  "backup.dueDays": "It's been {n} days since your last backup.", "backup.never": "You haven't backed up your data yet.",
  "backup.now": "Back up now", "backup.later": "Later",

  "health.title": "Financial health", "health.miniHint": "See what makes up your score",
  "health.aria": "Health score {score} out of 100: {level}",
  "health.level.excellent": "Excellent", "health.level.good": "Good", "health.level.fair": "Fair", "health.level.low": "Needs attention",
  "health.levelText.excellent": "Your money habits are in great shape. Keep it up.",
  "health.levelText.good": "You're on solid ground, with a few things to improve.",
  "health.levelText.fair": "Some areas need work. The tips below show where to start.",
  "health.levelText.low": "Your finances are under pressure. Start with the lowest factor below.",
  "health.basis": "Based on the last 90 days · {n} of 5 factors",
  "health.notYet": "Add a little more information to get your score. It needs at least 2 of these:",
  "health.disclaimer": "A guide to your habits, not financial advice. Each factor is worth up to 20 points.",
  "health.f.savings": "Savings rate", "health.f.debt": "Debt-to-income", "health.f.budget": "Budget adherence",
  "health.f.emergency": "Emergency fund", "health.f.consistency": "Spending consistency",
  "health.savings.value": "You kept {pct} of your income", "health.savings.negative": "You spent {amount} more than you earned",
  "health.savings.tipGood": "Great: saving 20% or more is a strong habit.",
  "health.savings.tipOk": "Good start. Aim to keep 20% of what you earn.",
  "health.savings.tipLow": "Try to spend less than you earn. Even 5% saved each month helps.",
  "health.needIncome": "Add your income to see this.",
  "health.debt.value": "{pct} of income goes to debt", "health.debt.none": "No debt payments recorded",
  "health.debt.tipGood": "Your debt payments are low compared with your income.",
  "health.debt.tipOk": "Manageable, but try to keep debt payments under 10% of income.",
  "health.debt.tipHigh": "Debt takes a big share of your income. Paying the most expensive debt first helps.",
  "health.budget.value": "Within budget {n} of {total} times",
  "health.budget.tipGood": "You stick to your budgets well.",
  "health.budget.tipLow": "You often go over. Check the budget is realistic, or watch the categories that overrun.",
  "health.needBudget": "Set a monthly budget or a category budget to see this.",
  "health.emergency.value": "Covers {n} of {target} months",
  "health.emergency.tipGood": "You've reached your emergency fund target.",
  "health.emergency.tipLow": "About {amount} more reaches your target.",
  "health.needEmergency": "Create an emergency fund goal to see this.",
  "health.needExpenses": "Record some expenses to see this.",
  "health.consistency.valueMonths": "Varies {pct} month to month ({n} months)",
  "health.consistency.valueWeeks": "Varies {pct} week to week ({n} weeks)",
  "health.consistency.tipGood": "Your spending is steady, which makes planning easier.",
  "health.consistency.tipLow": "Your spending swings a lot. Spreading big purchases out helps.",
  "health.needHistory": "Keep recording for a few weeks to see this.",

  "goal.title": "Savings goals", "goal.add": "Add goal", "goal.empty": "No goals yet. Saving for something? Add a goal and track it here.",
  "goal.newTitle": "New goal", "goal.editTitle": "Edit goal", "goal.name": "Goal name", "goal.namePh": "Trip, new phone, car…",
  "goal.target": "Target amount", "goal.deadline": "Reach by (optional)", "goal.isEmergency": "This is my emergency fund",
  "goal.amount": "Amount", "goal.addMoney": "Add money", "goal.withdraw": "Take out", "goal.delete": "Delete goal",
  "goal.deleteConfirm": "Tap again to delete this goal",
  "goal.progress": "{saved} of {target} ({pct}%)", "goal.reached": "Goal reached!",
  "goal.perMonth": "Save {amount} a month to reach it by {date}", "goal.covers": "Covers {n} months of spending",
  "goal.emergencyBadge": "Emergency", "goal.emergencyName": "Emergency fund",
  "goal.suggestTitle": "Start an emergency fund",
  "goal.suggestBody": "{months} months of your spending is about {amount}. Tap to create it.",
  "goal.suggestBodyNoData": "Aim for {months} months of spending. Tap to create it.",

  "rec.title": "Recurring", "rec.add": "Add", "rec.empty": "Rent, salary, subscriptions… Add them once and they're recorded automatically.",
  "rec.newTitle": "New recurring item", "rec.editTitle": "Edit recurring item", "rec.freq": "Repeats", "rec.start": "First date",
  "rec.notePh": "Rent, Netflix, salary…", "rec.delete": "Delete", "rec.deleteConfirm": "Tap again: entries already added stay",
  "rec.everyWeek": "Every {day}", "rec.everyMonth": "Every month on day {day}", "rec.everyYear": "Every year on {date}",
  "rec.next": "next {date}", "rec.tag": "Recurring",
  "rec.monthlyOut": "{amount}/month out", "rec.monthlyIn": "{amount}/month in",
  "rec.willAddOne": "1 past entry will be added now.", "rec.willAddMany": "{n} past entries will be added now.",
  "rec.firstOn": "First one on {date}.",

  "lock.title": "Enter your PIN", "lock.sub": "Pocket Ledger is locked", "lock.delete": "Delete",
  "lock.cancel": "Cancel", "lock.newTitle": "Choose a 4-digit PIN", "lock.newSub": "You'll enter it each time you open the app.",
  "lock.confirmTitle": "Enter it again to confirm", "lock.mismatch": "Those didn't match. Choose a PIN",
  "lock.currentTitle": "Enter your current PIN", "lock.wrong": "Wrong PIN. Try again.", "lock.wait": "Too many tries. Wait 30 seconds.",
  "lock.forgot": "Forgot PIN?",
  "lock.forgotBody": "The PIN can't be recovered. You can delete all data on this phone and start over, then restore a backup.",
  "lock.forgotWipe": "Delete all data", "lock.forgotConfirm": "Tap again to delete everything",
});

Object.assign(pt, {
  "tab.activity": "Transações", "tab.plan": "Plano", "tab.add": "Adicionar", "nav.back": "Voltar",
  "cat.debt": "Dívidas",
  "entry.expense": "Gasto", "entry.income": "Receita", "sheet.type": "Gasto ou receita",
  "sheet.addIncome": "Adicionar receita", "sheet.editIncome": "Editar receita", "sheet.source": "Origem", "sheet.deleteIncome": "Apagar receita",
  "sheet.quick": "Adição rápida", "action.addIncome": "Adicionar receita", "action.manage": "Gerenciar",
  "sheet.debtNote": "Use Dívidas para empréstimos, fatura do cartão e parcelas. Ela entra na parte de dívidas da sua nota de saúde.",
  "source.salary": "Salário", "source.freelance": "Freelance", "source.benefits": "Benefícios", "source.investments": "Investimentos",
  "source.gift": "Presente", "source.other": "Outro",
  "freq.weekly": "Toda semana", "freq.monthly": "Todo mês", "freq.yearly": "Todo ano",
  "home.income": "Receitas", "home.left": "Sobra", "home.comingUp": "Próximos",
  "activity.spent": "{amount} gastos", "activity.earned": "{amount} recebidos",
  "reports.incomeLine": "{amount} de receita",
  "settings.savedOne": "1 registro salvo.", "settings.savedMany": "{n} registros salvos.",
  "settings.wipeConfirmOne": "Toque de novo para apagar 1 registro de vez", "settings.wipeConfirmMany": "Toque de novo para apagar {n} registros de vez",
  "settings.dataHint": "Seus dados ficam salvos apenas neste celular. Faça um backup de vez em quando para não perder tudo se limpar o navegador ou trocar de celular.",
  "settings.emergencyTarget": "Meta da reserva de emergência", "settings.months": "{n} meses de gastos",
  "settings.security": "Bloqueio do app", "settings.pinHint": "Pedir um PIN de 4 dígitos ao abrir o app. Protege de olhares curiosos; não criptografa seus dados.",
  "settings.pinTurnOn": "Ativar bloqueio por PIN", "settings.pinOn": "O bloqueio por PIN está ativo. O app bloqueia ao abrir e após um minuto em segundo plano.",
  "settings.pinChange": "Trocar PIN", "settings.pinOff": "Desativar bloqueio por PIN",
  "settings.remindBackup": "Lembrar de fazer backup", "settings.remindOff": "Nunca", "settings.remindDays": "A cada {n} dias",
  "toast.restoredOne": "1 registro restaurado", "toast.restoredMany": "{n} registros restaurados",
  "toast.nothingToExport": "Ainda não há nada para exportar.",
  "toast.addedIncome": "Adicionado: {amount} · {cat}",
  "toast.pinOn": "Bloqueio por PIN ativado", "toast.pinOff": "Bloqueio por PIN desativado", "toast.pinChanged": "PIN alterado",
  "toast.goalAdded": "Meta criada: {name}", "toast.goalSaved": "{name} salva", "toast.goalDeleted": "{name} apagada",
  "toast.goalIn": "{amount} guardados em {name}", "toast.goalOut": "{amount} retirados de {name}",
  "toast.recSaved": "Item recorrente salvo", "toast.recDeleted": "Item recorrente apagado. Os registros anteriores continuam.",
  "toast.recAddedOne": "1 registro recorrente adicionado", "toast.recAddedMany": "{n} registros recorrentes adicionados",
  "csv.type": "Tipo",
  "err.goalName": "Dê um nome à meta.", "err.deadline": "Escolha uma data futura ou deixe em branco.",
  "err.withdraw": "Você pode retirar até {amount}.",
  "backup.dueDays": "Já faz {n} dias desde o seu último backup.", "backup.never": "Você ainda não fez backup dos seus dados.",
  "backup.now": "Fazer backup", "backup.later": "Depois",

  "health.title": "Saúde financeira", "health.miniHint": "Veja o que compõe sua nota",
  "health.aria": "Nota de saúde {score} de 100: {level}",
  "health.level.excellent": "Excelente", "health.level.good": "Boa", "health.level.fair": "Regular", "health.level.low": "Precisa de atenção",
  "health.levelText.excellent": "Seus hábitos financeiros estão ótimos. Continue assim.",
  "health.levelText.good": "Você está em terreno firme, com alguns pontos a melhorar.",
  "health.levelText.fair": "Algumas áreas precisam de cuidado. As dicas abaixo mostram por onde começar.",
  "health.levelText.low": "Suas finanças estão apertadas. Comece pelo fator com a menor nota.",
  "health.basis": "Com base nos últimos 90 dias · {n} de 5 fatores",
  "health.notYet": "Adicione mais algumas informações para ver sua nota. São necessários pelo menos 2 destes:",
  "health.disclaimer": "Um guia dos seus hábitos, não uma recomendação financeira. Cada fator vale até 20 pontos.",
  "health.f.savings": "Taxa de poupança", "health.f.debt": "Dívidas sobre a renda", "health.f.budget": "Cumprimento do orçamento",
  "health.f.emergency": "Reserva de emergência", "health.f.consistency": "Regularidade dos gastos",
  "health.savings.value": "Você guardou {pct} da sua renda", "health.savings.negative": "Você gastou {amount} a mais do que recebeu",
  "health.savings.tipGood": "Ótimo: guardar 20% ou mais é um hábito forte.",
  "health.savings.tipOk": "Bom começo. Tente guardar 20% do que recebe.",
  "health.savings.tipLow": "Tente gastar menos do que recebe. Guardar até 5% por mês já ajuda.",
  "health.needIncome": "Adicione suas receitas para ver isto.",
  "health.debt.value": "{pct} da renda vai para dívidas", "health.debt.none": "Nenhum pagamento de dívida registrado",
  "health.debt.tipGood": "Seus pagamentos de dívidas são baixos em relação à renda.",
  "health.debt.tipOk": "Dá para administrar, mas tente manter as dívidas abaixo de 10% da renda.",
  "health.debt.tipHigh": "As dívidas tomam uma grande parte da sua renda. Quitar primeiro a mais cara ajuda.",
  "health.budget.value": "Dentro do orçamento {n} de {total} vezes",
  "health.budget.tipGood": "Você cumpre bem seus orçamentos.",
  "health.budget.tipLow": "Você costuma passar do limite. Veja se o orçamento é realista ou acompanhe as categorias que estouram.",
  "health.needBudget": "Defina um orçamento mensal ou por categoria para ver isto.",
  "health.emergency.value": "Cobre {n} de {target} meses",
  "health.emergency.tipGood": "Você atingiu a meta da reserva de emergência.",
  "health.emergency.tipLow": "Faltam cerca de {amount} para atingir a meta.",
  "health.needEmergency": "Crie uma meta de reserva de emergência para ver isto.",
  "health.needExpenses": "Registre alguns gastos para ver isto.",
  "health.consistency.valueMonths": "Varia {pct} de um mês para outro ({n} meses)",
  "health.consistency.valueWeeks": "Varia {pct} de uma semana para outra ({n} semanas)",
  "health.consistency.tipGood": "Seus gastos são estáveis, o que facilita o planejamento.",
  "health.consistency.tipLow": "Seus gastos oscilam muito. Distribuir as compras grandes ajuda.",
  "health.needHistory": "Continue registrando por algumas semanas para ver isto.",

  "goal.title": "Metas de economia", "goal.add": "Nova meta", "goal.empty": "Nenhuma meta ainda. Está juntando dinheiro para algo? Crie uma meta e acompanhe aqui.",
  "goal.newTitle": "Nova meta", "goal.editTitle": "Editar meta", "goal.name": "Nome da meta", "goal.namePh": "Viagem, celular novo, carro…",
  "goal.target": "Valor da meta", "goal.deadline": "Até quando (opcional)", "goal.isEmergency": "Esta é minha reserva de emergência",
  "goal.amount": "Valor", "goal.addMoney": "Guardar", "goal.withdraw": "Retirar", "goal.delete": "Apagar meta",
  "goal.deleteConfirm": "Toque de novo para apagar esta meta",
  "goal.progress": "{saved} de {target} ({pct}%)", "goal.reached": "Meta atingida!",
  "goal.perMonth": "Guarde {amount} por mês para chegar lá até {date}", "goal.covers": "Cobre {n} meses de gastos",
  "goal.emergencyBadge": "Emergência", "goal.emergencyName": "Reserva de emergência",
  "goal.suggestTitle": "Comece uma reserva de emergência",
  "goal.suggestBody": "{months} meses dos seus gastos dão cerca de {amount}. Toque para criar.",
  "goal.suggestBodyNoData": "O ideal é ter {months} meses de gastos guardados. Toque para criar.",

  "rec.title": "Recorrentes", "rec.add": "Adicionar", "rec.empty": "Aluguel, salário, assinaturas… Cadastre uma vez e eles são registrados sozinhos.",
  "rec.newTitle": "Novo item recorrente", "rec.editTitle": "Editar item recorrente", "rec.freq": "Repete", "rec.start": "Primeira data",
  "rec.notePh": "Aluguel, Netflix, salário…", "rec.delete": "Apagar", "rec.deleteConfirm": "Toque de novo: os registros já feitos continuam",
  "rec.everyWeek": "Toda {day}", "rec.everyMonth": "Todo mês no dia {day}", "rec.everyYear": "Todo ano em {date}",
  "rec.next": "próximo {date}", "rec.tag": "Recorrente",
  "rec.monthlyOut": "{amount}/mês de saída", "rec.monthlyIn": "{amount}/mês de entrada",
  "rec.willAddOne": "1 registro anterior será adicionado agora.", "rec.willAddMany": "{n} registros anteriores serão adicionados agora.",
  "rec.firstOn": "O primeiro será em {date}.",

  "lock.title": "Digite seu PIN", "lock.sub": "O Pocket Ledger está bloqueado", "lock.delete": "Apagar",
  "lock.cancel": "Cancelar", "lock.newTitle": "Escolha um PIN de 4 dígitos", "lock.newSub": "Você vai digitá-lo sempre que abrir o app.",
  "lock.confirmTitle": "Digite de novo para confirmar", "lock.mismatch": "Os PINs não conferem. Escolha um PIN",
  "lock.currentTitle": "Digite seu PIN atual", "lock.wrong": "PIN incorreto. Tente de novo.", "lock.wait": "Muitas tentativas. Aguarde 30 segundos.",
  "lock.forgot": "Esqueceu o PIN?",
  "lock.forgotBody": "O PIN não pode ser recuperado. Você pode apagar todos os dados deste celular e recomeçar, depois restaurar um backup.",
  "lock.forgotWipe": "Apagar todos os dados", "lock.forgotConfirm": "Toque de novo para apagar tudo",
});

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
