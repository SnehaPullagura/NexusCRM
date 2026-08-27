from typing import Any, Dict, List
from app.modules.contracts.schemas import CurrencyRateItem

WORLD_CURRENCIES: Dict[str, Dict[str, Any]] = {
    "USD": {"name": "US Dollar", "symbol": "$", "rate_to_usd": 1.0, "is_active": True},
    "EUR": {"name": "Euro", "symbol": "€", "rate_to_usd": 1.085, "is_active": True},
    "GBP": {"name": "British Pound", "symbol": "£", "rate_to_usd": 1.295, "is_active": True},
    "JPY": {"name": "Japanese Yen", "symbol": "¥", "rate_to_usd": 0.0066, "is_active": True},
    "CAD": {"name": "Canadian Dollar", "symbol": "CA$", "rate_to_usd": 0.735, "is_active": True},
    "AUD": {"name": "Australian Dollar", "symbol": "A$", "rate_to_usd": 0.655, "is_active": True},
    "CHF": {"name": "Swiss Franc", "symbol": "CHF", "rate_to_usd": 1.125, "is_active": True},
    "SGD": {"name": "Singapore Dollar", "symbol": "S$", "rate_to_usd": 0.745, "is_active": True},
    "INR": {"name": "Indian Rupee", "symbol": "₹", "rate_to_usd": 0.0119, "is_active": True},
    "AED": {"name": "UAE Dirham", "symbol": "AED", "rate_to_usd": 0.272, "is_active": True},
    "BRL": {"name": "Brazilian Real", "symbol": "R$", "rate_to_usd": 0.185, "is_active": True},
    "SEK": {"name": "Swedish Krona", "symbol": "kr", "rate_to_usd": 0.095, "is_active": True},
    "NZD": {"name": "New Zealand Dollar", "symbol": "NZ$", "rate_to_usd": 0.605, "is_active": True},
    "HKD": {"name": "Hong Kong Dollar", "symbol": "HK$", "rate_to_usd": 0.128, "is_active": True},
    "KRW": {"name": "South Korean Won", "symbol": "₩", "rate_to_usd": 0.00074, "is_active": True},
    "MXN": {"name": "Mexican Peso", "symbol": "Mex$", "rate_to_usd": 0.054, "is_active": True},
    "ZAR": {"name": "South African Rand", "symbol": "R", "rate_to_usd": 0.055, "is_active": True},
    "NOK": {"name": "Norwegian Krone", "symbol": "kr", "rate_to_usd": 0.092, "is_active": True},
    "PLN": {"name": "Polish Zloty", "symbol": "zł", "rate_to_usd": 0.255, "is_active": True},
    "ILS": {"name": "Israeli New Shekel", "symbol": "₪", "rate_to_usd": 0.270, "is_active": True},
    "DKK": {"name": "Danish Krone", "symbol": "kr.", "rate_to_usd": 0.145, "is_active": True},
    "TRY": {"name": "Turkish Lira", "symbol": "₺", "rate_to_usd": 0.029, "is_active": True},
    "SAR": {"name": "Saudi Riyal", "symbol": "SR", "rate_to_usd": 0.266, "is_active": True},
    "THB": {"name": "Thai Baht", "symbol": "฿", "rate_to_usd": 0.028, "is_active": True},
    "IDR": {"name": "Indonesian Rupiah", "symbol": "Rp", "rate_to_usd": 0.000063, "is_active": True},
    "MYR": {"name": "Malaysian Ringgit", "symbol": "RM", "rate_to_usd": 0.225, "is_active": True},
    "PHP": {"name": "Philippine Peso", "symbol": "₱", "rate_to_usd": 0.0175, "is_active": True},
    "CLP": {"name": "Chilean Peso", "symbol": "CLP$", "rate_to_usd": 0.00108, "is_active": True},
    "COP": {"name": "Colombian Peso", "symbol": "COL$", "rate_to_usd": 0.000248, "is_active": True},
    "CZK": {"name": "Czech Koruna", "symbol": "Kč", "rate_to_usd": 0.0435, "is_active": True},
    "HUF": {"name": "Hungarian Forint", "symbol": "Ft", "rate_to_usd": 0.00275, "is_active": True},
    "RON": {"name": "Romanian Leu", "symbol": "lei", "rate_to_usd": 0.218, "is_active": True},
    "TWD": {"name": "New Taiwan Dollar", "symbol": "NT$", "rate_to_usd": 0.0315, "is_active": True},
    "VND": {"name": "Vietnamese Dong", "symbol": "₫", "rate_to_usd": 0.0000395, "is_active": True},
    "ARS": {"name": "Argentine Peso", "symbol": "AR$", "rate_to_usd": 0.00105, "is_active": True},
    "EGP": {"name": "Egyptian Pound", "symbol": "E£", "rate_to_usd": 0.0205, "is_active": True},
    "KWD": {"name": "Kuwaiti Dinar", "symbol": "KD", "rate_to_usd": 3.26, "is_active": True},
    "QAR": {"name": "Qatari Riyal", "symbol": "QR", "rate_to_usd": 0.274, "is_active": True},
    "BHD": {"name": "Bahraini Dinar", "symbol": "BD", "rate_to_usd": 2.65, "is_active": True},
    "OMR": {"name": "Omani Rial", "symbol": "OMR", "rate_to_usd": 2.60, "is_active": True},
}


class CurrencyConverter:
    @staticmethod
    def get_supported_currencies() -> List[CurrencyRateItem]:
        return [
            CurrencyRateItem(
                code=code,
                name=data["name"],
                symbol=data["symbol"],
                rate_to_usd=data["rate_to_usd"],
                is_active=data["is_active"],
            )
            for code, data in sorted(WORLD_CURRENCIES.items())
        ]

    @staticmethod
    def convert(amount: float, from_curr: str, to_curr: str) -> float:
        from_code = from_curr.upper()
        to_code = to_curr.upper()

        if from_code == to_code:
            return amount

        rate_from = WORLD_CURRENCIES.get(from_code, {}).get("rate_to_usd", 1.0)
        rate_to = WORLD_CURRENCIES.get(to_code, {}).get("rate_to_usd", 1.0)

        # Convert to USD first, then to target currency
        amount_in_usd = amount * rate_from
        amount_in_target = amount_in_usd / rate_to
        return round(amount_in_target, 2)
