"""Net-profit comparison and sell-or-store endpoints."""
import time
from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel, Field

from profit_calc import net_earnings, storage_plan
from routers.predict import _build_prediction, _load_forecast_model

router = APIRouter(prefix="/api")
Crop = Literal["Onion", "Potato", "Tomato"]
Lang = Literal["en", "hi", "pa"]
_cache: dict = {}
FALLBACK_MAE = 142.9  # backtest figure, used if the model metadata has none

TEXT = {
    "en": {
        "best": "{m} gives the most in hand today: ₹{n}.",
        "leader": "{h} has the higher price, but after costs {m} pays more.",
        "sell": "Sell today: about ₹{n}.",
        "store": "Store for {d} days: about ₹{n}, ₹{g} more than today. This is an estimate, not a guarantee.",
        "noise": "The expected gain from storing is within forecast noise.",
        "spoil": "Spoilage risk is high. Check your produce often.",
        "dates": "These mandis last reported on different dates, so compare with care.",
    },
    "hi": {
        "best": "आज सबसे ज़्यादा शुद्ध कमाई {m} में है: ₹{n}।",
        "leader": "{h} में भाव ऊँचा है, पर खर्च निकालने के बाद {m} में ज़्यादा बचता है।",
        "sell": "आज ही बेचें: लगभग ₹{n}।",
        "store": "{d} दिन भंडारण करें: लगभग ₹{n}, आज से ₹{g} ज़्यादा। यह अनुमान है, गारंटी नहीं।",
        "noise": "भंडारण से होने वाला अनुमानित लाभ पूर्वानुमान की गलती के दायरे में है।",
        "spoil": "फसल खराब होने का जोखिम ज़्यादा है। उपज को बार-बार जाँचें।",
        "dates": "इन मंडियों के भाव अलग-अलग तारीखों के हैं, तुलना सावधानी से करें।",
    },
    "pa": {
        "best": "ਅੱਜ ਸਭ ਤੋਂ ਵੱਧ ਸ਼ੁੱਧ ਕਮਾਈ {m} ਵਿੱਚ ਹੈ: ₹{n}।",
        "leader": "{h} ਵਿੱਚ ਭਾਅ ਉੱਚਾ ਹੈ, ਪਰ ਖਰਚੇ ਕੱਢ ਕੇ {m} ਵਿੱਚ ਵੱਧ ਬਚਦਾ ਹੈ।",
        "sell": "ਅੱਜ ਹੀ ਵੇਚੋ: ਲਗਭਗ ₹{n}।",
        "store": "{d} ਦਿਨ ਸਟੋਰ ਕਰੋ: ਲਗਭਗ ₹{n}, ਅੱਜ ਨਾਲੋਂ ₹{g} ਵੱਧ। ਇਹ ਅੰਦਾਜ਼ਾ ਹੈ, ਗਾਰੰਟੀ ਨਹੀਂ।",
        "noise": "ਸਟੋਰ ਕਰਨ ਦਾ ਅੰਦਾਜ਼ਨ ਲਾਭ ਪੂਰਵ ਅਨੁਮਾਨ ਦੀ ਗਲਤੀ ਦੇ ਦਾਇਰੇ ਵਿੱਚ ਹੈ।",
        "spoil": "ਫ਼ਸਲ ਖਰਾਬ ਹੋਣ ਦਾ ਖਤਰਾ ਵੱਧ ਹੈ। ਉਪਜ ਨੂੰ ਵਾਰ-ਵਾਰ ਜਾਂਚੋ।",
        "dates": "ਇਨ੍ਹਾਂ ਮੰਡੀਆਂ ਦੇ ਭਾਅ ਵੱਖ-ਵੱਖ ਤਾਰੀਖਾਂ ਦੇ ਹਨ, ਤੁਲਨਾ ਧਿਆਨ ਨਾਲ ਕਰੋ।",
    },
}


def _predict(crop, mandi):
    hit = _cache.get((crop, mandi))
    if hit and time.monotonic() - hit[0] < 300:
        return hit[1]
    data = _build_prediction(crop, mandi)
    _cache[(crop, mandi)] = (time.monotonic(), data)
    return data


def _notes(data):
    return [f"{data['mandi']}: {data[k]}" for k in ("data_note", "model_note") if data.get(k)]


class Mandi(BaseModel):
    name: str = Field(min_length=1)
    transport: float = Field(0, ge=0)
    other: float = Field(0, ge=0)
    commission_pct: float = Field(0, ge=0, le=100)
    commission_fixed: float = Field(0, ge=0)
    price_override: float | None = Field(None, gt=0)


class CompareRequest(BaseModel):
    crop: Crop
    quantity_qtl: float = Field(gt=0)
    mandis: list[Mandi] = Field(min_length=2, max_length=5)
    language: Lang = "en"


@router.post("/profit/compare")
def compare(req: CompareRequest):
    rows, notes = [], []
    for m in req.mandis:
        data = _predict(req.crop, m.name)
        costs = m.model_dump(exclude={"name", "price_override"})
        price = m.price_override or data["latest_price"]
        rows.append({
            "name": m.name, "latest_date": data["latest_date"],
            "today": net_earnings(price, req.quantity_qtl, **costs),
            "forecast": [{"date": f["date"], **net_earnings(f["price"], req.quantity_qtl, **costs)}
                         for f in data["forecast"]],
        })
        notes += _notes(data)
    ranked = sorted(rows, key=lambda r: r["today"]["net"], reverse=True)
    best, top = ranked[0], max(rows, key=lambda r: r["today"]["price"])
    t = TEXT[req.language]
    not_best = top["today"]["price"] > best["today"]["price"]
    text = t["best"].format(m=best["name"], n=f"{best['today']['net']:,.0f}")
    if not_best:
        text += " " + t["leader"].format(h=top["name"], m=best["name"])
    if len({r["latest_date"] for r in rows}) > 1:
        notes.insert(0, t["dates"])
    return {"mandis": rows, "best_mandi": best["name"], "highest_price_mandi": top["name"],
            "price_leader_is_not_best": not_best,
            "margin": round(best["today"]["net"] - ranked[1]["today"]["net"], 2),
            "warnings": notes, "explanation": text}


class StorageRequest(BaseModel):
    crop: Crop
    mandi: str = Field(min_length=1)
    quantity_qtl: float = Field(gt=0)
    storage_available: bool = True
    storage_cost_per_qtl_day: float = Field(0, ge=0)
    spoilage_pct: float = Field(0, ge=0, le=100)
    max_days: int = Field(7, ge=1, le=7)
    transport: float = Field(0, ge=0)
    other: float = Field(0, ge=0)
    commission_pct: float = Field(0, ge=0, le=100)
    price_override: float | None = Field(None, gt=0)
    language: Lang = "en"


@router.post("/storage/plan")
def plan(req: StorageRequest):
    data = _predict(req.crop, req.mandi)
    pair = data.get("confidence", {}).get("per_pair", {})
    meta = _load_forecast_model()[1] or {}
    mae = pair.get("model_mae") or meta.get("backtest_mae") or FALLBACK_MAE
    result = storage_plan(
        req.price_override or data["latest_price"], [f["price"] for f in data["forecast"]],
        req.quantity_qtl, mae, req.max_days, req.spoilage_pct, req.storage_cost_per_qtl_day,
        req.storage_available, transport=req.transport, other=req.other,
        commission_pct=req.commission_pct)
    t = TEXT[req.language]
    day = result["recommended_day"]
    pick = result["days"][day]
    text = t["store" if day else "sell"].format(d=day, n=f"{pick['net']:,.0f}", g=f"{pick['gain']:,.0f}")
    notes = _notes(data)
    if result["within_noise"]:
        notes.insert(0, t["noise"])
    if req.storage_available and (req.spoilage_pct >= 5 or req.crop == "Tomato"):
        notes.insert(0, t["spoil"])
    return {**result, "latest_date": data["latest_date"], "mae": mae,
            "warnings": notes, "explanation": text}
