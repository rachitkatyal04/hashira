const fs = require("fs");

//  Decode string in any base to BigInt (no parseInt overflow)
function decodeValue(value, base) {
  let result = 0n;
  const digits = value.toLowerCase();
  const chars = "0123456789abcdefghijklmnopqrstuvwxyz";

  for (let i = 0; i < digits.length; i++) {
    const digit = BigInt(chars.indexOf(digits[i]));
    if (digit < 0n || digit >= BigInt(base)) {
      throw new Error(`Invalid digit ${digits[i]} for base ${base}`);
    }
    result = result * BigInt(base) + digit;
  }
  return result;
}

//  Greatest Common Divisor for BigInt
function gcd(a, b) {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

//  Lagrange interpolation at x = 0 (exact rational arithmetic)
function lagrangeInterpolation(x, y) {
  let numResult = 0n; // numerator
  let denResult = 1n; // denominator

  const k = x.length;
  for (let i = 0; i < k; i++) {
    let num = y[i];
    let den = 1n;

    for (let j = 0; j < k; j++) {
      if (i !== j) {
        num *= -x[j];
        den *= x[i] - x[j];
      }
    }

    // Add fractions: numResult/denResult + num/den
    numResult = numResult * den + num * denResult;
    denResult = denResult * den;

    // Reduce fraction
    const g = gcd(numResult, denResult);
    numResult /= g;
    denResult /= g;
  }

  return numResult / denResult; // final result
}

function main() {
  try {
    //  Select input file (default = input1.json)
    const file = process.argv[2] || "input1.json";

    // 1. Read JSON
    const data = fs.readFileSync(file, "utf8");
    const obj = JSON.parse(data);

    const n = obj.keys.n;
    const k = obj.keys.k;

    const x = [];
    const y = [];

    // 2. Decode values
    Object.keys(obj).forEach((key) => {
      if (key === "keys") return;

      const xi = BigInt(key);
      const base = parseInt(obj[key].base);
      const value = obj[key].value;

      const yi = decodeValue(value, base);

      x.push(xi);
      y.push(yi);
    });

    // 👉 Print decoded points
    console.log(`\nUsing file: ${file}`);
    console.log("Decoded points (x, y):");
    for (let i = 0; i < x.length; i++) {
      console.log(`(${x[i].toString()}, ${y[i].toString()})`);
    }

    // 3. Take first k points
    const xk = x.slice(0, k);
    const yk = y.slice(0, k);

    // 4. Interpolate
    const secret = lagrangeInterpolation(xk, yk);

    console.log("\nSecret (c) =", secret.toString());
  } catch (err) {
    console.error("Error:", err);
  }
}

main();
