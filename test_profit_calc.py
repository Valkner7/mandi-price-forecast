"""Run: python test_profit_calc.py"""
from profit_calc import net_earnings, storage_plan

assert net_earnings(2500, 20, transport=1000, other=500)["net"] == 48500
assert net_earnings(2650, 20, transport=3000, other=700)["net"] == 49300
# highest price loses on net
assert net_earnings(2650, 20, transport=5000)["net"] < net_earnings(2500, 20, transport=500)["net"]


def plan(price, **kw):
    args = dict(today_price=2000, forecast=[price] * 7, quantity=50, mae=100,
                max_days=7, spoilage_pct=0, storage_per_day=0)
    return storage_plan(**{**args, **kw})


small = plan(2050)
assert small["recommended_day"] == 0 and small["within_noise"]
assert plan(2600)["recommended_day"] == 3
assert plan(2600, spoilage_pct=50)["recommended_day"] == 0
assert plan(2600, storage_available=False)["recommended_day"] == 0
assert [s["day"] for s in plan(2600, max_days=2)["scenarios"]] == [0, 2]
print("ALL PROFIT CHECKS PASSED")
