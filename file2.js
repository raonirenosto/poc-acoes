const fs = require("fs")
const path = require("path")

const ANO_NASCIMENTO = 1985
const APORTE_MENSAL = 8000 // 🔥 ALTERADO AQUI

// ===============================
// 📥 LEITURA DOS ARQUIVOS
// ===============================

const inputProventos = path.join(__dirname, "input2.txt")
const inputInvestido = path.join(__dirname, "input.txt")

const textoProventos = fs.readFileSync(inputProventos, "utf-8")
const textoInvestido = fs.readFileSync(inputInvestido, "utf-8")

const linhas = textoProventos
  .split("\n")
  .map(l => l.trim())
  .filter(Boolean)

// ===============================
// 🧠 FUNÇÕES
// ===============================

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

// ===============================
// 💸 PROVENTOS
// ===============================

const { mes, ano } = getMesAnterior()

let totalProventos = 0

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

// ===============================
// 💰 TOTAL INVESTIDO
// ===============================

const regex = /R\$\s?([\d\.]+,\d{2})/g

let match
let totalInvestido = 0

while ((match = regex.exec(textoInvestido)) !== null) {
  let valor = match[1]
  valor = valor.replace(/\./g, "").replace(",", ".")
  totalInvestido += parseFloat(valor)
}

// ===============================
// 📊 DY
// ===============================

const dyMensal = (totalProventos / totalInvestido) * 100
const dyDecimal = dyMensal / 100

// ===============================
// 🚀 SIMULAÇÃO ATÉ 60 ANOS
// ===============================

function simularAte60(capitalInicial, aporteMensal, dyMensalDecimal) {

  let patrimonio = capitalInicial
  const historico = []

  const hoje = new Date()
  const anoLimite = ANO_NASCIMENTO + 60

  let data = new Date(hoje.getFullYear(), hoje.getMonth(), 1)

  let bateu10k = false

  while (data.getFullYear() <= anoLimite) {

    // 🔥 APORTE MENSAL (AGORA 8K)
    patrimonio += aporteMensal

    const rendaMes = patrimonio * dyMensalDecimal

    const idade = data.getFullYear() - ANO_NASCIMENTO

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

console.log("💰 Total investido:",
  totalInvestido.toLocaleString("pt-BR", { minimumFractionDigits: 2 })
)

console.log("💸 Proventos atual:",
  totalProventos.toLocaleString("pt-BR", { minimumFractionDigits: 2 })
)

console.log("📊 DY mensal:", dyMensal.toFixed(2) + "%")
console.log("💸 Aporte mensal:", APORTE_MENSAL.toLocaleString("pt-BR"))

const simulacao = simularAte60(totalInvestido, APORTE_MENSAL, dyDecimal)

console.log("\n🚀 Simulação até 60 anos:\n")

simulacao.forEach(item => {

  const destaque = item.marco ? ` ${item.marco}` : ""

  console.log(
    `${item.mes} | 👤 ${item.idade} anos${destaque} → 💰 ${item.patrimonio.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` +
    ` | 💸 ${item.renda.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
  )
})

// ===============================
// 🏁 FINAL
// ===============================

const ultimo = simulacao[simulacao.length - 1]

console.log("\n======================")
console.log("🏁 Situação aos 60 anos:")
console.log("👤 Idade:", ultimo.idade, "anos")
console.log("💰 Patrimônio:",
  ultimo.patrimonio.toLocaleString("pt-BR", { minimumFractionDigits: 2 })
)

console.log("💸 Renda mensal:",
  ultimo.renda.toLocaleString("pt-BR", { minimumFractionDigits: 2 })
)