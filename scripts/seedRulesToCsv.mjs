// scripts/seedRulesToCsv.mjs
// Перетворює db/rules/seedRules.js із застосунку на CSV для імпорту на сторінці /rules.
// Запуск: node scripts\seedRulesToCsv.mjs "<шлях до seedRules.js>"
// Результат: scripts\seed_rules.csv (формат title;priority;content)
import fs from "node:fs"

const src = process.argv[2]
if (!src) {
  console.error('Вкажіть шлях: node scripts\\seedRulesToCsv.mjs "<seedRules.js>"')
  process.exit(1)
}
const code = fs.readFileSync(src, "utf8")
const start = code.indexOf("const rules")
const eq = code.indexOf("[", start)
const end = code.indexOf("export const seedAllRules")
if (start < 0 || end < 0) {
  console.error("Не знайдено масив rules у файлі")
  process.exit(1)
}
const rules = new Function("return " + code.slice(eq, end).trim().replace(/;\s*$/, ""))()

const esc = (v) => {
  const s = String(v ?? "")
  return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
const lines = ["title;priority;content"]
for (const r of rules) {
  const text = String(r.text)
    .split(/\r?\n/)
    .filter((l) => l.trim() !== "")
    .map((l) =>
      l
        .split("|")
        .map((c) => c.trim())
        .join(" | "),
    )
    .join("\n")
  lines.push([esc(r.title), "0", esc(text)].join(";"))
}
fs.mkdirSync("scripts", { recursive: true })
fs.writeFileSync("scripts/seed_rules.csv", "\uFEFF" + lines.join("\n"), "utf8")
console.log(`Готово: ${rules.length} правил -> scripts/seed_rules.csv`)
