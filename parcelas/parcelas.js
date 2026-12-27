// Núcleo independente para uso local no navegador ou Node.js.
"use strict";
const laboratorio = (() => {
  const spec = {
    "id": "parcelas",
    "example": "42;2028-01-31;600;3\n43;2028-02-10;100;3",
    "params": [
      [
        "interest",
        "Juros mensais (%)",
        1,
        0,
        100,
        0.01
      ],
      [
        "fee",
        "Taxa (%)",
        2,
        0,
        100,
        0.01
      ],
      [
        "asof",
        "Referência",
        "2028-03-15"
      ],
      [
        "ceiling",
        "Limite mensal (R$)",
        245,
        0,
        1000000,
        0.01
      ]
    ],
    "measure": 6,
    "max": 200000
  };
  function check(ok, message) {
    if (!ok) throw new Error(message);
  }
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  function number(x, min=-1e9, max=1e9, integer=false) {
    const text=String(x).trim().replace(",",".");
    const n=Number(text);
    check(/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) && n>=min && n<=max && (!integer || Number.isInteger(n)),
      "Informe "+(integer?"um inteiro":"um número")+" de "+min+" a "+max+".");
    return n;
  }
  function lines(input, limit=500) {
    const rows=input.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    check(rows.length && rows.length<=limit, "Informe de 1 a "+limit+" linhas não vazias.");
    return rows;
  }
  function fields(line,n,i) {
    const parts=line.split(";").map(x=>x.trim());
    check(parts.length===n && parts.every(Boolean),"Confira os "+n+" campos da linha "+(i+1)+".");
    return parts;
  }
  function date(s) {
    const d=Date.parse(s+"T00:00:00Z");
    check(/^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(d) && new Date(d).toISOString().startsWith(s),
      "Informe uma data válida no formato AAAA-MM-DD.");
    return d/86400000;
  }
  const day = n=>new Date(n*86400000).toISOString().slice(0,10);

  function compute(input, p) {
    const ref=date(p.asof), seen=new Set(), rows=[], months=new Map();
    function scaled(v) {
      check(Math.abs(Math.round(v*100)-v*100)<1e-6,"Use até duas casas decimais.");
      return Math.round(v*100);
    }
    const interest=scaled(p.interest), fee=scaled(p.fee);
    let principal=0, charges=0, fees=0;
    lines(input).forEach((line,i)=>{
      const [id,s,amount,count]=fields(line,4,i);
      check(!seen.has(id),"Código de contrato repetido.");
      seen.add(id); date(s);
      const n=number(count,1,1200,true), value=scaled(number(amount,.01,1000000));
      check(value>=n && rows.length+n<=5000,"Confira o limite de parcelas e o mínimo de um centavo por parcela.");
      const [year,month,d]=s.split("-").map(Number);
      check(year>=1000 && year<=9899,"Use anos de 1000 a 9899.");
      let balance=value;
      principal+=value;
      for(let k=1;k<=n;k++) {
        const m=month-1+k;
        const last=new Date(Date.UTC(year,m+1,0)).getUTCDate();
        const due=Date.UTC(year,m,Math.min(d,last))/86400000, key=day(due).slice(0,7);
        const part=Math.floor(value/n)+(k<=value%n?1:0);
        const cost=Math.round(part*k*interest/10000), service=Math.round((part+cost)*fee/10000);
        const total=part+cost+service;
        balance-=part; charges+=cost; fees+=service;
        months.set(key,(months.get(key)||0)+total);
        rows.push([id,k,day(due),part/100,cost/100,service/100,total/100,balance/100,
          due<ref?"Anterior":due===ref?"Hoje":"Futura"]);
      }
    });
    rows.sort((a,b)=>a[2].localeCompare(b[2]));
    for(const row of rows) row.push(months.get(row[2].slice(0,7))/100);
    const over=[...months].filter(([,cost])=>cost>scaled(p.ceiling)).map(([month])=>month).sort();
    return {metrics:{"Total (R$)":(principal+charges+fees)/100,"Principal":principal/100,"Juros":charges/100,"Taxas":fees/100,
      "Pico mensal":Math.max(...months.values())/100,"Acima do limite":over.length},
      cols:["Contrato","Nº","Vencimento","Principal","Juros","Taxa","Total","Saldo","Data","Total do mês"],rows,
      note:over.length?"Meses acima do limite mensal em reais. "+over.join(", "):"Todos os meses cabem no limite escolhido."};
  }

  function run(input=spec.example, options={}) {
    check(typeof input==="string" && input.trim().length>0 && input.length<=spec.max,
      "Informe dados de entrada dentro do limite indicado.");
    const p={};
    for (const [key,label,value,lo,hi,step] of spec.params) {
      const raw=options[key] ?? value;
      if (Array.isArray(lo)) {
        check(lo.includes(raw),"Escolha uma opção para "+label+".");
        p[key]=raw;
      } else if (typeof value==="number") {
        p[key]=number(raw,lo,hi,step===1);
      } else {
        p[key]=String(raw).trim();
        check(p[key].length<=100,"Reduza o campo "+label+".");
      }
    }
    const output=compute(input.trim(),p);
    check(output.rows.length && output.rows.length<=5000,"A análise deve produzir de 1 a 5000 linhas.");
    check(output.rows.every(row=>row.length===output.cols.length),"A tabela tem dimensões inconsistentes.");
    check([...Object.values(output.metrics), ...output.rows.flat()].every(v=>typeof v!=="number" || Number.isFinite(v)),
      "Os valores ultrapassaram a precisão disponível.");
    return output;
  }
  function csv(cols,rows) {
    const cell=v=>{
      let s=String(v);
      if(typeof v==="string" && /^[\s\uFEFF]*[=+@-]/u.test(s)) s="'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    };
    return "\uFEFF"+[cols,...rows].map(row=>row.map(cell).join(";")).join("\r\n");
  }
  function select(rows,term="",column=-1,direction=1) {
    const wanted=fold(term.trim());
    const filtered=rows.filter(row=>row.some(value=>fold(value).includes(wanted)));
    if(column>=0) filtered.sort((a,b)=>direction * (typeof a[column]==="number" && typeof b[column]==="number"
      ? a[column]-b[column] : String(a[column]).localeCompare(String(b[column]),"pt-BR",{numeric:true})));
    return filtered;
  }
  return {spec,run,csv,select};
})();
if (typeof module !== "undefined") module.exports=laboratorio;
