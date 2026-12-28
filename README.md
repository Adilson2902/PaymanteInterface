# Parcelamento de contratos

**Java · Interfaces**

O exemplo transforma o valor de um contrato em uma sequência de parcelas. A implementação local de Paypal serve para estudar a troca de regras de cobrança por meio de uma interface.

## Simulação de parcelas sem substituir o contrato

O método `simular` gera um calendário independente para cada prazo. O terminal exibe o total e o acréscimo sobre o principal usando soma decimal.

Use `javac -encoding UTF-8 -d out -sourcepath src test/ParcelasTeste.java && java -ea -cp out ParcelasTeste` para executar a suíte local.

## Por onde começar

- [src/progam/Programa.java](./src/progam/Programa.java)
- [src/entities/services/ProcessContract.java](./src/entities/services/ProcessContract.java)
- [src/entities/services/Paypal.java](./src/entities/services/Paypal.java)

## Execução local

```bash
javac -d out -sourcepath src src/progam/Programa.java
java -cp out progam.Programa
```

## Como conferir

Use o contrato 42, data `05/03/2026`, valor 600 e três parcelas. Acompanhe os vencimentos e onde as taxas entram no valor de cada mês. A simulação roda localmente.

## Calendário de parcelas

Confira o rateio de centavos, o custo das taxas e o saldo do principal a cada vencimento.

Baixe o repositório e abra [o painel local](parcelas/index.html) no navegador. O exemplo já vem preenchido. Use código;data;valor;parcelas por linha. Informe a data como AAAA-MM-DD e o valor em reais. Use **Fixar referência**, altere os parâmetros e clique em **Analisar** para comparar os indicadores.

Juros simples sobre cada fração pelo número do mês. A taxa incide depois dos juros. Os vencimentos mantêm o dia original quando possível. Até 1200 parcelas por contrato e 5000 no conjunto. Simulação didática. A análise roda localmente e não altera a aplicação. Use dados fictícios. O CSV respeita a busca e a ordenação. O JSON inclui toda a entrada e os parâmetros.

Para testar o cálculo com Node.js 18 ou superior, execute `node --test parcelas/parcelas.test.cjs`.
