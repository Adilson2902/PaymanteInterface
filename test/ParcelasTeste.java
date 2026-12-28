// javac -d out -sourcepath src test/ParcelasTeste.java && java -ea -cp out ParcelasTeste
import entities.model.Contract;
import entities.services.ContractPayment;
import entities.services.Paypal;
import entities.services.ProcessContract;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;

public class ParcelasTeste {
    public static void main(String[] args) {
        ZoneId zona = ZoneId.systemDefault();
        LocalDate data = LocalDate.of(2024, 1, 31);
        Contract c = new Contract(42, Date.from(data.atStartOfDay(zona).toInstant()), 600.0);
        ProcessContract processo = new ProcessContract(new Paypal());
        processo.contrato(c, 3);
        processo.contrato(c, 3);
        assert c.getInstallment().size() == 3;
        assert c.getInstallment().get(0).getSaldo() == 206.04;
        assert c.getInstallment().get(2).getSaldo() == 210.12;
        assert c.getInstallment().get(0).getDueDate().toInstant().atZone(zona)
                .toLocalDate().equals(LocalDate.of(2024, 2, 29));
        assert c.getInstallment().get(1).getDueDate().toInstant().atZone(zona)
                .toLocalDate().equals(LocalDate.of(2024, 3, 31));
        java.util.List<entities.model.Installment> previa = processo.simular(c, 6);
        assert previa.size() == 6;
        previa.get(0).setSaldo(0.0);
        previa.clear();
        assert c.getInstallment().size() == 3 && c.getInstallment().get(0).getSaldo() == 206.04;
        c.setValue(100.0);
        new ProcessContract(new ContractPayment() {
            public double payment(double n) { return 0; }
            public double duepayment(double n, int m) { return 0; }
        }).contrato(c, 3);
        assert c.getInstallment().get(0).getSaldo() == 33.34;
        assert c.getInstallment().get(2).getSaldo() == 33.33;
        for (int n : new int[]{0, -1, 1201}) {
            try { processo.contrato(c, n); throw new AssertionError(); }
            catch (IllegalArgumentException esperado) { assert c.getInstallment().size() == 3; }
        }
    }
}
