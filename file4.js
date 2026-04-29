const fs = require("fs")
const path = require("path")

// ===============================
// 🔥 PARAMETROS VIA CLI
// ===============================

const APORTE_MENSAL = Number(process.argv[2]) || 8000

function parseDataBR(dataStr) {
  if (!dataStr) return null

  const [dia, mes, ano] = dataStr.split("/")
  if (!dia || !mes || !ano) return null

  return new Date(ano, mes - 1, dia)
}

const DATA_NASCIMENTO = parseDataBR(process.argv[3]) || new Date(1985, 0, 1)
const DATA_INICIO = parseDataBR(process.argv[4]) || new Date()

// 🔥 NOVOS PARAMETROS
const PATRIMONIO_INICIAL = Number(process.argv[5])
const PROVENTO_MENSAL_INICIAL = Number(process.argv[6])

// ===============================
// 📥 LEITURA DOS ARQUIVOS (fallback)
// ===============================

let totalInvestido = 0
let totalProventos = 0

if (PATRIMONIO_INICIAL && PROVENTO_MENSAL_INICIAL) {

  totalInvestido = PATRIMONIO_INICIAL
  totalProventos = PROVENTO_MENSAL_INICIAL

} else {

  const inputProventos = path.join(__dirname, "input2.txt")
  const inputInvestido = path.join(__dirname, "input.txt")

  const textoProventos = fs.readFileSync(inputProventos, "utf-8")
  const textoInvestido = fs.readFileSync(inputInvestido, "utf-8")

  const linhas = textoProventos
    .split("\n")
    .map(l => l.trim())
    .filter(Boolean)

  function getMesAnterior() {
    const hoje = new Date()

    const mes = hoje.getMonth() === 0 ? 11 : hoje.getMonth() - 1
    const ano = hoje.getMonth() === 0 ? hoje.getFullYear() - 1 : hoje.getFullYear()

    return { mes, ano }
  }

  function parseBRL(valorStr) {
    return parseFloat(
      valorStr.replace("R$", "").trim().replace(/\./g, "").replace(",", ".")
    )
  }

  const { mes, ano } = getMesAnterior()

  for (let i = 0; i < linhas.length; i++) {

    if (/^[A-Z]{4,5}11$/.test(linhas[i])) {

      const status = linhas[i + 2]
      const dataPagamentoStr = linhas[i + 5]
      const valorStr = linhas[i + 8]

      if (status !== "Pago") continue

      const [dia, mesStr, anoStr] = dataPagamentoStr.split("/")
      const data = new Date(anoStr, mesStr - 1, dia)

      if (data.getMonth() === mes && data.getFullYear() === ano) {
        totalProventos += parseBRL(valorStr)
      }
    }
  }

  const regex = /R\$\s?([\d\.]+,\d{2})/g

  let match

  while ((match = regex.exec(textoInvestido)) !== null) {
    let valor = match[1]
    valor = valor.replace(/\./g, "").replace(",", ".")
    totalInvestido += parseFloat(valor)
  }
}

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
// 📊 DY
// ===============================

const dyMensal = (totalProventos / totalInvestido) * 100
const dyDecimal = dyMensal / 100

// ===============================
// 🚀 SIMULAÇÃO
// ===============================

function simularAte60(capitalInicial, aporteMensal, dyMensalDecimal) {

  let patrimonio = capitalInicial
  const historico = []

  const anoLimite = DATA_NASCIMENTO.getFullYear() + 60

  let data = new Date(DATA_INICIO.getFullYear(), DATA_INICIO.getMonth(), 1)

  let bateu10k = false

  while (data.getFullYear() <= anoLimite) {

    patrimonio += aporteMensal

    const rendaMes = patrimonio * dyMensalDecimal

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
      marco,
      aporte: aporteMensal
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

console.log("💰 Patrimônio inicial:",
  formatBR(totalInvestido)
)

console.log("💸 Renda inicial:",
  formatBR(totalProventos)
)

console.log("📊 DY mensal:", dyMensal.toFixed(2) + "%")
console.log("💸 Aporte mensal:", formatBR(APORTE_MENSAL, 0))

const simulacao = simularAte60(totalInvestido, APORTE_MENSAL, dyDecimal)

console.log("\n🚀 Simulação:\n")

simulacao.forEach(item => {

  const destaque = item.marco ? ` ${item.marco}` : ""

  const mes = pad(item.mes, 7)
  const idade = pad(`${item.idade} anos`, 8)
  const patrimonio = pad(formatBR(item.patrimonio), 15)
  const renda = pad(formatBR(item.renda), 12)
  const aporte = pad(formatBR(item.aporte, 0), 10)

  console.log(
    `${mes} | 👤 ${idade}${destaque} | 💰 ${patrimonio} | 💸 ${renda} | 🏦 ${aporte}`
  )
})

const ultimo = simulacao[simulacao.length - 1]

console.log("\n======================")
console.log("🏁 Aos 60 anos:")
console.log("👤 Idade:", ultimo.idade)
console.log("💰 Patrimônio:", formatBR(ultimo.patrimonio))
console.log("💸 Renda:", formatBR(ultimo.renda))