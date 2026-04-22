export interface Point {
  x: number;
  y: number;
}

export interface MathFunctionDef {
  id: string;
  name: string;
  equation: string;
  pointsToSolve: number[];
  calcY: (x: number) => number;
  hint: (x: number) => string;
  domain: [number, number];
  range: [number, number];
  ticksX: number[];
  ticksY: number[];
  curveDomain?: [number, number]; // For custom domains like sqrt (0 to 10)
  generateCurveData: () => any[]; 
}

// Generate smooth curve points
const defaultGenerateCurve = (calcY: (x: number) => number, dMin: number, dMax: number, step = 0.1) => {
  const data = [];
  for (let x = dMin; x <= dMax; x += step) {
    const y = calcY(x);
    if (!isNaN(y) && isFinite(y)) {
      data.push({ cx: x, cy: y });
    }
  }
  return data;
}

export const mathFunctions: MathFunctionDef[] = [
  {
    id: "quadratic",
    name: "Quadratic Function",
    equation: "y = x²",
    pointsToSolve: [-2, -1, 0, 1, 2],
    calcY: (x) => parseFloat((x * x).toFixed(2)),
    hint: (x) => `x ကို နှစ်ထပ်ကိန်းတင်ရမှာပါ။ ဥပမာ (${x}) × (${x}) လုပ်ကြည့်ပါ။ negative ဂဏန်းနှစ်ခုမြှောက်ရင် positive ဖြစ်တာ သတိပြုပါ။`,
    domain: [-3, 3],
    range: [-1, 9],
    ticksX: [-3,-2,-1,0,1,2,3],
    ticksY: [-1,0,1,2,3,4,5,6,7,8,9],
    generateCurveData: function() { return defaultGenerateCurve(this.calcY, this.domain[0], this.domain[1], 0.1); }
  },
  {
    id: "constant",
    name: "Constant Function",
    equation: "y = 1",
    pointsToSolve: [-3, -2, -1, 0, 1, 2, 3],
    calcY: (x) => 1,
    hint: (x) => `Constant function ပါ။ x တန်ဖိုးဘယ်လောက်ဖြစ်ဖြစ် y တန်ဖိုးက အမြဲတမ်း 1 ပါပဲ။`,
    domain: [-4, 4],
    range: [-4, 4],
    ticksX: [-4,-3,-2,-1,0,1,2,3,4],
    ticksY: [-4,-3,-2,-1,0,1,2,3,4],
    generateCurveData: function() { return defaultGenerateCurve(this.calcY, this.domain[0], this.domain[1], 1); }
  },
  {
    id: "identity",
    name: "Identity Function",
    equation: "y = x",
    pointsToSolve: [-2, -1, 0, 1, 2, 3],
    calcY: (x) => x,
    hint: (x) => `Identity function မှာ y တန်ဖိုးက x တန်ဖိုးနဲ့ အတိအကျတူပါတယ်။`,
    domain: [-4, 4],
    range: [-4, 4],
    ticksX: [-4,-3,-2,-1,0,1,2,3,4],
    ticksY: [-4,-3,-2,-1,0,1,2,3,4],
    generateCurveData: function() { return defaultGenerateCurve(this.calcY, this.domain[0], this.domain[1], 1); }
  },
  {
    id: "sqrt",
    name: "Square Root Function",
    equation: "y = √x",
    pointsToSolve: [0, 1, 4, 9],
    calcY: (x) => parseFloat(Math.sqrt(x).toFixed(2)),
    hint: (x) => `Square root ရှာရမှာပါ။ ဘယ်ဂဏန်းကို သူ့ကိုယ်သူမြှောက်ရင် ${x} ရမလဲ စဉ်းစားကြည့်ပါ။`,
    domain: [-1, 10], 
    range: [-2, 4],
    curveDomain: [0, 9.5],
    ticksX: [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    ticksY: [-2, -1, 0, 1, 2, 3, 4],
    generateCurveData: function() { return defaultGenerateCurve(this.calcY, 0, 9.5, 0.1); }
  },
  {
    id: "absolute",
    name: "Absolute Value Function",
    equation: "y = |x|",
    pointsToSolve: [-3, -2, -1, 0, 1, 2, 3],
    calcY: (x) => Math.abs(x),
    hint: (x) => `Absolute value ဆိုတာ magnitude/အကွာအဝေးကို ပြတာမို့ အမြဲတမ်း positive ဖြစ်ပါတယ်။ x က ${x} ဖြစ်လို့ y က အပေါင်း ${Math.abs(x)} ဖြစ်ရပါမယ်။`,
    domain: [-4, 4],
    range: [-2, 5],
    ticksX: [-4,-3,-2,-1,0,1,2,3,4],
    ticksY: [-2,-1,0,1,2,3,4,5],
    generateCurveData: function() { return defaultGenerateCurve(this.calcY, this.domain[0], this.domain[1], 0.1); }
  },
  {
    id: "reciprocal",
    name: "Reciprocal Function",
    equation: "y = 1/x",
    pointsToSolve: [-4, -2, -1, 1, 2, 4],
    calcY: (x) => x === 0 ? NaN : parseFloat((1 / x).toFixed(2)),
    hint: (x) => `1 ကို x တန်ဖိုး ${x} နဲ့ စားရပါမယ်။ အပိုင်းကိန်းအနေနဲ့ (ဥပမာ 1/2) ရေးပေးလို့ရပါတယ်။`,
    domain: [-4, 4],
    range: [-4, 4],
    ticksX: [-4,-3,-2,-1,0,1,2,3,4],
    ticksY: [-4,-3,-2,-1,0,1,2,3,4],
    generateCurveData: function() { 
      // Need two separate segments to avoid connecting across asymptote at x=0
      const data = [];
      for (let x = -4; x <= -0.1; x += 0.1) data.push({ cx: x, cy: 1/x });
      data.push({ cx: 0, cy: null }); // break line
      for (let x = 0.1; x <= 4; x += 0.1) data.push({ cx: x, cy: 1/x });
      return data;
    }
  },
  {
    id: "cubic",
    name: "Cubic Function",
    equation: "y = x³",
    pointsToSolve: [-2, -1, 0, 1, 2],
    calcY: (x) => parseFloat(Math.pow(x, 3).toFixed(2)),
    hint: (x) => `x တန်ဖိုးကို ၃ ခါ မြှောက်ရပါမယ်။ ဥပမာ (${x}) × (${x}) × (${x}) လုပ်ကြည့်ပါ။ negative ဂဏန်းကို မဂဏန်းထပ်ကိန်းတင်ရင် negative ပြန်ထွက်ပါတယ်။`,
    domain: [-3, 3],
    range: [-9, 9],
    ticksX: [-3,-2,-1,0,1,2,3],
    ticksY: [-9,-8,-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6,7,8,9],
    generateCurveData: function() { return defaultGenerateCurve(this.calcY, this.domain[0], this.domain[1], 0.1); }
  },
  {
    id: "cuberoot",
    name: "Cube Root Function",
    equation: "y = ∛x",
    pointsToSolve: [-8, -1, 0, 1, 8],
    calcY: (x) => parseFloat(Math.cbrt(x).toFixed(2)),
    hint: (x) => `ဘယ်ဂဏန်းကို ၃ ခါမြှောက်ရင် ${x} ရမလဲဆိုတာ စဉ်းစားရမှာပါ။`,
    domain: [-9, 9],
    range: [-3, 3],
    ticksX: [-9,-8,-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6,7,8,9],
    ticksY: [-3,-2,-1,0,1,2,3],
    generateCurveData: function() { return defaultGenerateCurve(this.calcY, this.domain[0], this.domain[1], 0.2); }
  }
];
