import pytest

from co2 import CAR_G_PER_KM, GRID_G_PER_WH, Ride, estimate_saved_g


def test_factors():
    assert CAR_G_PER_KM == pytest.approx(248.55, abs=0.01)
    assert GRID_G_PER_WH == 0.444


def test_estimate():
    # 10 km, 100 Wh from the grid: 2485.5 - 44.4
    assert estimate_saved_g(10, 100) == pytest.approx(2485.5 - 44.4, abs=0.1)
    assert estimate_saved_g(10, 0, displaced_share=0.5) == pytest.approx(1242.7, abs=0.1)
    assert estimate_saved_g(0, 100) < 0


def test_ride_integration():
    r = Ride()
    for i in range(3601):              # 1 h at 1 s steps
        r.add(i * 1000, 20.0, 48.0, 4.0)
    assert r.km == pytest.approx(20.0, rel=1e-3)
    assert r.wh == pytest.approx(192.0, rel=1e-3)
    solar = Ride(grid_share=0.0)
    solar.km, solar.wh = r.km, r.wh
    assert solar.co2_saved_g() > r.co2_saved_g()


def test_ride_ignores_gaps_and_regen():
    r = Ride()
    r.add(0, 20, 48, 4)
    r.add(60_000, 20, 48, 4)           # 60 s gap: ignored
    assert r.km == 0
    r.add(61_000, -20, 48, -2)         # reverse speed counts, negative current does not
    assert r.km > 0 and r.wh == 0


def test_sdg_summary():
    r = Ride(grid_share=0.0, displaced_share=0.8)
    r.km = 10.0
    r.wh = 120.0
    summary = r.sdg_summary(
        period_start_utc="2026-12-23T08:00:00Z",
        period_end_utc="2026-12-23T08:30:00Z",
    )
    assert summary["schema_version"] == "sdg-impact-v1"
    assert summary["kit_id"] == "open-ebike-kit"
    assert "13.2" in summary["sdg_targets"]
    assert summary["measured"]["distance_km"] == 10.0
    assert summary["measured"]["energy_pack_wh"] == 120.0
    assert summary["measured"]["energy_solar_wh"] is None
    assert summary["estimates"]["co2e_avoided_g"] == pytest.approx(10.0 * 0.8 * CAR_G_PER_KM, abs=0.2)
    assert summary["assumptions"]["verified"] is False

