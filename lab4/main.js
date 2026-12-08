// Варіант 1
function calculateSum(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total += i;
  }
  return total;
}

const multiply = function (a, b) {
  return a * b;
};

const power = (a, b) => a ** b;

function harmonicSeries(n) {
  if (n <= 1) return 1;
  return 1 / n + harmonicSeries(n - 1);
}

function createMultiplier(factor) {
  return function (value) {
    return value * factor;
  };
}

function applyFunction(value, callback) {
  return callback(value);
}

function processSet(inputSet, transform) {
  const output = [];
  for (const element of inputSet) {
    output.push(transform(element));
  }
  return output;
}

// Варіант 2
function findMax(a, b) {
  return a >= b ? a : b;
}

const subtract = function (a, b) {
  return a - b;
};

const sqrt = (n) => Math.sqrt(n);

function geometricProgression(n, a, r) {
  if (n <= 1) return a;
  return a * (r ** (n - 1)) + geometricProgression(n - 1, a, r);
}

function createDivider(divisor) {
  return function (value) {
    return value / divisor;
  };
}

function applyOperation(a, b, operation) {
  return operation(a, b);
}

// Демонстрація в консолі
const times3 = createMultiplier(3);
const times4 = createMultiplier(4);
const setA = new Set([2, 3, 5, 7, 11]);

const divBy4 = createDivider(4);
const divBy10 = createDivider(10);
const setB = new Set([3, 6, 9, 12]);

console.log("=== Варіант 1 (Козак Максим, КН-310) ===");
console.log("calculateSum(12):", calculateSum(12));
console.log("multiply(8, 9):", multiply(8, 9));
console.log("power(3, 4):", power(3, 4));
console.log("harmonicSeries(5):", harmonicSeries(5).toFixed(4));
console.log("createMultiplier(3)(12) / (4)(12):", times3(12), "/", times4(12));
console.log("applyFunction(12, x => x * 2):", applyFunction(12, (x) => x * 2));
console.log("processSet(setA, x => x + 10):", processSet(setA, (x) => x + 10));

console.log("\n=== Варіант 2 ===");
console.log("findMax(19, 12):", findMax(19, 12));
console.log("subtract(45, 17):", subtract(45, 17));
console.log("sqrt(144):", sqrt(144));
console.log("geometricProgression(5, 3, 2):", geometricProgression(5, 3, 2));
console.log("createDivider(4)(40) / (10)(40):", divBy4(40), "/", divBy10(40));
console.log("applyOperation(15, 7, (a, b) => a + b):", applyOperation(15, 7, (a, b) => a + b));
console.log("processSet(setB, x => x ** 2):", processSet(setB, (x) => x ** 2));

if (typeof document !== "undefined") {
  const renderTable = (targetId, rows) => {
    const tbody = document.getElementById(targetId);
    if (!tbody) return;
    tbody.innerHTML = rows
      .map(
        ([idx, name, expr, res]) => `
        <tr>
          <td class="fn-idx">${idx}</td>
          <td>${name}</td>
          <td><code>${expr}</code></td>
          <td class="fn-res">${res}</td>
        </tr>`
      )
      .join("");
  };

  renderTable("v1-rows", [
    ["01", "Сума чисел 1..n", "calculateSum(12)", calculateSum(12)],
    ["02", "Множення (Function Expression)", "multiply(8, 9)", multiply(8, 9)],
    ["03", "Степінь (Arrow Function)", "power(3, 4)", power(3, 4)],
    ["04", "Рекурсивний гармонічний ряд", "harmonicSeries(5)", harmonicSeries(5).toFixed(4)],
    ["05", "Замикання createMultiplier", "times3(12) / times4(12)", `${times3(12)} / ${times4(12)}`],
    ["06", "Callback applyFunction", "applyFunction(12, x => x ** 2)", applyFunction(12, (x) => x ** 2)],
    ["07*", "Обробка Set через callback", "processSet({2,3,5,7,11}, x => x + 10)", `[${processSet(setA, (x) => x + 10).join(", ")}]`]
  ]);

  renderTable("v2-rows", [
    ["01", "Максимум двох чисел", "findMax(19, 12)", findMax(19, 12)],
    ["02", "Віднімання (Function Expression)", "subtract(45, 17)", subtract(45, 17)],
    ["03", "Квадратний корінь (Arrow)", "sqrt(144)", sqrt(144)],
    ["04", "Сума геометричної прогресії", "geometricProgression(5, 3, 2)", geometricProgression(5, 3, 2)],
    ["05", "Замикання createDivider", "divBy4(40) / divBy10(40)", `${divBy4(40)} / ${divBy10(40)}`],
    ["06", "Callback applyOperation", "applyOperation(15, 7, (a,b) => a * b)", applyOperation(15, 7, (a, b) => a * b)],
    ["07*", "Обробка Set через callback", "processSet({3,6,9,12}, x => x ** 2)", `[${processSet(setB, (x) => x ** 2).join(", ")}]`]
  ]);

  const runBtn = document.getElementById("runInteractive");
  if (runBtn) {
    runBtn.addEventListener("click", () => {
      const n = Math.max(1, Math.min(30, Number(document.getElementById("inputN").value) || 5));
      const a = Number(document.getElementById("inputA").value) || 4;
      const b = Number(document.getElementById("inputB").value) || 3;
      const out = document.getElementById("interactiveOut");
      out.textContent = [
        `calculateSum(${n})                => ${calculateSum(n)}`,
        `harmonicSeries(${n})              => ${harmonicSeries(n).toFixed(5)}`,
        `multiply(${a}, ${b})               => ${multiply(a, b)}`,
        `power(${a}, ${b})                  => ${power(a, b)}`,
        `findMax(${a}, ${b})                => ${findMax(a, b)}`,
        `geometricProgression(${n}, ${a}, ${b}) => ${geometricProgression(n, a, b)}`
      ].join("\n");
    });
  }
}
