# Rate Calculation Logic

Comprehensive documentation of pricing and rate calculation in OWASP Juice Shop.

## Product Pricing

Every product has dual pricing:
- **price**: Standard customer price
- **deluxePrice**: Discounted price for deluxe members

## Order Total Formula

```
Total = (Σ(itemPrice × quantity) - discount) + delivery
```

## Bonus Points

```
Bonus = ROUND(itemPrice / 10) × quantity
```

Points convert 1:1 to wallet currency.