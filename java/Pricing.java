import java.math.BigDecimal;
import java.math.RoundingMode;

public class Pricing {
    static final BigDecimal RATE = new BigDecimal("0.10");

    public static void main(String[] args) {
        if (args.length == 0) {
            System.out.println("Usage: java Pricing.java <price> [price ...]  (dollars, one per bottle)");
            return;
        }
        BigDecimal subtotal = BigDecimal.ZERO;
        for (String a : args) {
            try {
                BigDecimal p = new BigDecimal(a);
                if (p.signum() < 0) throw new NumberFormatException();
                subtotal = subtotal.add(p);
            } catch (NumberFormatException e) {
                System.err.println("Invalid price: " + a);
                System.exit(1);
            }
        }
        subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);
        BigDecimal off = args.length >= 3
            ? subtotal.multiply(RATE).setScale(2, RoundingMode.HALF_UP)
            : BigDecimal.ZERO.setScale(2);
        System.out.printf("Bottles  : %d%n", args.length);
        System.out.printf("Subtotal : $%s%n", subtotal);
        System.out.printf("Discount : -$%s%n", off);
        System.out.printf("Total    : $%s%n", subtotal.subtract(off));
    }
}
