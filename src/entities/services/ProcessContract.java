package entities.services;

import entities.model.Contract;
import entities.model.Installment;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Objects;

public class ProcessContract {
    private final ContractPayment payment;

    public ProcessContract(ContractPayment payment) {
        this.payment = Objects.requireNonNull(payment);
    }

    private static BigDecimal money(double amount) {
        if (!Double.isFinite(amount) || amount < 0) throw new IllegalArgumentException("Valor inválido.");
        return BigDecimal.valueOf(amount).setScale(2, RoundingMode.HALF_UP);
    }

    public void contrato(Contract contract, int months) {
        List<Installment> result = simular(contract, months);
        contract.setInstallment(result);
    }

    public List<Installment> simular(Contract contract, int months) {
        if (contract == null || contract.getData() == null || contract.getValue() == null) {
            throw new IllegalArgumentException("Informe data e valor.");
        }
        if (months < 1 || months > 1200) throw new IllegalArgumentException("Use de 1 a 1200 parcelas.");
        BigDecimal total = money(contract.getValue());
        if (total.compareTo(BigDecimal.valueOf(months, 2)) < 0) {
            throw new IllegalArgumentException("Cada parcela precisa de pelo menos um centavo de principal.");
        }
        BigDecimal base = total.divide(BigDecimal.valueOf(months), 2, RoundingMode.DOWN);
        int extra = total.subtract(base.multiply(BigDecimal.valueOf(months))).movePointRight(2).intValueExact();
        ZoneId zone = ZoneId.systemDefault();
        LocalDate start = contract.getData().toInstant().atZone(zone).toLocalDate();
        List<Installment> result = new ArrayList<>();
        for (int i = 1; i <= months; i++) {
            // Os centavos restantes são distribuídos pelas primeiras parcelas.
            BigDecimal principal = i <= extra ? base.add(BigDecimal.valueOf(1, 2)) : base;
            BigDecimal interest = money(payment.duepayment(principal.doubleValue(), i));
            BigDecimal subtotal = principal.add(interest);
            BigDecimal fee = money(payment.payment(subtotal.doubleValue()));
            double amount = subtotal.add(fee).doubleValue();
            if (!Double.isFinite(amount)) throw new IllegalArgumentException("Valor fora do limite.");
            Date due = Date.from(start.plusMonths(i).atStartOfDay(zone).toInstant());
            result.add(new Installment(due, amount));
        }
        return result;
    }
}
