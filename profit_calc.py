"""Pure net-earnings and storage maths. No FastAPI, no model imports."""
from math import sqrt


def net_earnings(price, quantity, commission_pct=0.0, commission_fixed=0.0,
                 transport=0.0, other=0.0, spoilage_pct=0.0, storage_per_day=0.0, days=0):
    sellable = quantity * (1 - spoilage_pct / 100) if days else quantity
    gross = price * sellable
    commission = gross * commission_pct / 100 + commission_fixed
    storage = storage_per_day * quantity * days  # paid on everything put into store
    return {
        "price": round(price, 2), "sellable_qtl": round(sellable, 2), "gross": round(gross, 2),
        "commission": round(commission, 2), "transport": transport, "other": other,
        "storage": round(storage, 2),
        "net": round(gross - commission - transport - other - storage, 2),
    }


def uncertainty_band(mae, days, sellable):
    """Rough heuristic, NOT a statistical interval."""
    return round(mae * sqrt(days) * sellable, 2)


def storage_plan(today_price, forecast, quantity, mae, max_days, spoilage_pct,
                 storage_per_day, storage_available=True, **costs):
    """days[0] is selling now. Recommend storing only if the gain beats the band."""
    today = {"day": 0, "band": 0.0, "gain": 0.0, **net_earnings(today_price, quantity, **costs)}
    days = [today]
    last = min(max_days, len(forecast)) if storage_available else 0
    for d in range(1, last + 1):
        row = net_earnings(forecast[d - 1], quantity, spoilage_pct=spoilage_pct,
                           storage_per_day=storage_per_day, days=d, **costs)
        days.append({"day": d, **row, "gain": round(row["net"] - today["net"], 2),
                     "band": uncertainty_band(mae, d, row["sellable_qtl"])})
    wanted = sorted({d for d in (3, 7) if d <= last} or ({last} if last else set()))
    scenarios = [today] + [days[d] for d in wanted]
    worthwhile = [s for s in scenarios[1:] if s["gain"] > s["band"]]
    pick = max(worthwhile, key=lambda s: s["net"], default=today)
    return {"days": days, "scenarios": scenarios, "recommended_day": pick["day"],
            "best_day": max(days, key=lambda s: s["net"])["day"],
            "within_noise": pick["day"] == 0 and any(s["gain"] > 0 for s in scenarios[1:])}
