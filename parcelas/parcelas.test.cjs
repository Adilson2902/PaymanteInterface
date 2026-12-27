const { test } = require("node:test");
const assert = require("node:assert/strict");
const { run, spec, csv, select } = require("./parcelas.js");

test("cenário inicial e exportação do recorte", () => {
  const data=run();
  assert.equal(Object.keys(data.metrics).length,6);
  assert.ok(data.rows.some(row=>typeof row[spec.measure]==="number"));
  const original=structuredClone(data.rows);
  const sorted=select(data.rows,"",0,-1);
  assert.deepEqual(data.rows,original);
  assert.equal(sorted.length,original.length);
  assert.ok(csv(data.cols,sorted).startsWith("\uFEFF"));
  assert.match(csv(["A"],[["=teste"]]), /'=teste/);
  assert.deepEqual(select([["Árvore"],["Lago"]],"arvo"),[["Árvore"]]);
  assert.throws(()=>run(""));
});
test("centavos preservados e datas sem desvio cumulativo",()=>{
  const r=run("A;2028-01-31;100;3");
  assert.deepEqual(r.rows.map(x=>x[3]),[33.34,33.33,33.33]);
  assert.deepEqual(r.rows.map(x=>x[2]),["2028-02-29","2028-03-31","2028-04-30"]);
  assert.equal(r.rows.at(-1)[7],0);
});
test("taxa após juros e limite conjunto",()=>{
  const r=run("A;2027-01-01;600;3\nB;2027-01-02;100;1");
  assert.deepEqual(r.rows[0].slice(3,7),[200,2,4.04,206.04]);
  assert.equal(r.metrics["Acima do limite"],1);
  assert.throws(()=>run("A;2027-01-01;0.02;3"));
});
