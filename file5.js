// ===============================
// 🔥 PARAMETROS VIA CLI
// ===============================

function parseDataBR(dataStr) {
  if (!dataStr) return null

  const [dia, mes, ano] = dataStr.split("/")
  if (!dia || !mes || !ano) return null

  return new Date(ano, mes - 1, dia)
}

// 👉 NOVOS PARAMETROS
const DATA_NASCIMENTO = parseDataBR(process.argv[2]) || new Date(1985, 0, 1)
const DATA_INICIO = parseDataBR(process.argv[3]) || new Date()
const PATRIMONIO_INICIAL = Number(process.argv[4]) || 100000
const PROVENTO_MENSAL_INICIAL = Number(process.argv[5]) || 500

// ===============================
// 🧠 FUNÇÕES
// ===============================

function calcularIdade(dataNascimento, dataAtual) {
  let idade = dataAtual.getFullYear() - dataNascimento.getFullYear()

  const mesAtual = dataAtual.getMonth()
  const mesNasc = dataNascimento.getMonth()

  if (
    mesAtual < mesNasc ||
    (mesAtual === mesNasc && dataAtual.getDate() < dataNascimento.getDate())
  ) {
    idade--
  }

  return idade
}

function formatBR(valor, casas = 2) {
  return valor.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas
  })
}

function pad(str, tamanho) {
  return str.toString().padStart(tamanho, " ")
}

// ===============================
// 📊 DY (baseado no provento inicial)
// ===============================

const dyDecimal = PROVENTO_MENSAL_INICIAL / PATRIMONIO_INICIAL
const dyMensal = dyDecimal * 100

// ===============================
// 🚀 SIMULAÇÃO (REINVESTINDO)
// ===============================

function simularAte60(capitalInicial, dyMensalDecimal) {

  let patrimonio = capitalInicial
  const historico = []

  const anoLimite = DATA_NASCIMENTO.getFullYear() + 60
  let data = new Date(DATA_INICIO.getFullYear(), DATA_INICIO.getMonth(), 1)

  let bateu10k = false

  while (data.getFullYear() <= anoLimite) {

    const rendaMes = patrimonio * dyMensalDecimal

    // 🔥 REINVESTE tudo
    patrimonio += rendaMes

    const idade = calcularIdade(DATA_NASCIMENTO, data)

    const mesAno = data.toLocaleDateString("pt-BR", {
      month: "2-digit",
      year: "numeric"
    })

    let marco = ""

    if (!bateu10k && rendaMes >= 10000) {
      marco = "🔥🔥 BATEU 10K 🔥🔥"
      bateu10k = true
    }

    historico.push({
      mes: mesAno,
      patrimonio,
      renda: rendaMes,
      idade,
      marco
    })

    data.setMonth(data.getMonth() + 1)
  }

  return historico
}

// ===============================
// 📤 OUTPUT
// ===============================

console.log("\n======================")

console.log("📅 Início:", DATA_INICIO.toLocaleDateString("pt-BR"))
console.log("🎂 Nascimento:", DATA_NASCIMENTO.toLocaleDateString("pt-BR"))

console.log("💰 Patrimônio inicial:", formatBR(PATRIMONIO_INICIAL))
console.log("💸 Provento inicial:", formatBR(PROVENTO_MENSAL_INICIAL))
console.log("📊 DY mensal:", dyMensal.toFixed(2) + "%")

const simulacao = simularAte60(PATRIMONIO_INICIAL, dyDecimal)

console.log("\n🚀 Simulação (REINVESTINDO):\n")

simulacao.forEach(item => {

  const destaque = item.marco ? ` ${item.marco}` : ""

  const mes = pad(item.mes, 7)
  const idade = pad(`${item.idade} anos`, 8)
  const patrimonio = pad(formatBR(item.patrimonio), 15)
  const renda = pad(formatBR(item.renda), 12)

  console.log(
    `${mes} | 👤 ${idade}${destaque} | 💰 ${patrimonio} | 💸 ${renda}`
  )
})

const ultimo = simulacao[simulacao.length - 1]

console.log("\n======================")
console.log("🏁 Aos 60 anos:")
console.log("👤 Idade:", ultimo.idade)
console.log("💰 Patrimônio:", formatBR(ultimo.patrimonio))
console.log("💸 Renda:", formatBR(ultimo.renda))