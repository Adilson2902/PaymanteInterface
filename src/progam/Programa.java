package progam;

import entities.model.Contract;
import entities.model.Installment;
import entities.services.Paypal;
import entities.services.ProcessContract;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.ResolverStyle;
import java.util.Date;
import java.util.Locale;
import java.util.NoSuchElementException;
import java.util.Scanner;

public class Programa {
    public static void main(String[] args) {
        DateTimeFormatter format = DateTimeFormatter.ofPattern("dd/MM/uuuu").withResolverStyle(ResolverStyle.STRICT);
        try (Scanner sc = new Scanner(System.in)) {
            System.out.println("Número do contrato, data (dd/mm/aaaa), valor e quantidade de parcelas:");
            int number = Integer.parseInt(sc.next());
            LocalDate day = LocalDate.parse(sc.next(), format);
            double value = Double.parseDouble(sc.next().replace(',', '.'));
            int count = Integer.parseInt(sc.next());
            ZoneId zone = ZoneId.systemDefault();
            Contract contract = new Contract(number, Date.from(day.atStartOfDay(zone).toInstant()), value);
            new ProcessContract(new Paypal()).contrato(contract, count);
            for (Installment installment : contract.getInstallment()) {
                LocalDate due = installment.getDueDate().toInstant().atZone(zone).toLocalDate();
                System.out.printf(Locale.forLanguageTag("pt-BR"), "%s | R$ %.2f%n",
                        format.format(due), installment.getSaldo());
            }
        } catch (DateTimeParseException e) {
            System.err.println("Data inválida. Use dd/mm/aaaa.");
        } catch (NoSuchElementException | NumberFormatException e) {
            System.err.println("Confira o número, o valor e a quantidade de parcelas.");
        } catch (IllegalArgumentException e) {
            System.err.println(e.getMessage());
        }
    }
}
