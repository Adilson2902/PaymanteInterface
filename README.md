# Parcelamento de contratos

**Java · Interfaces**

O exemplo transforma o valor de um contrato em uma sequência de parcelas. A implementação local de Paypal serve para estudar a troca de regras de cobrança por meio de uma interface.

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
