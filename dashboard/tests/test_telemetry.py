from telemetry import checksum, parse


def line(body):
    return f"${body}*{checksum(body):02X}\n"


def test_parses_firmware_line():
    s = parse(line("EBK,1,1234,2,0,-183,4810,350,3,420,0,-1"))
    assert s.ms == 1234 and s.state == "RUN" and s.fault == ""
    assert s.speed_kmh == -18.3 and s.pack_v == 48.1 and s.battery_a == 3.5
    assert s.level == 3 and s.motor_a == 4.2 and s.solar_v == 0 and s.solar_w is None


def test_fault_and_solar():
    s = parse(line("EBK,1,5,4,6,0,5000,0,0,0,512,85"))
    assert s.state == "FAULT" and s.fault == "HOT" and s.solar_v == 51.2 and s.solar_w == 85.0


def test_rejects_bad_checksum():
    good = line("EBK,1,1,1,0,0,4800,0,1,0,0,-1")
    assert parse(good) is not None
    assert parse(good.replace("4800", "4900")) is None


def test_rejects_malformed():
    for bad in ["", "garbage", "$EBK,1,1*00", line("EBK,2,1,1,0,0,4800,0,1,0,0,-1"),
                line("EBK,1,1,9,0,0,4800,0,1,0,0,-1"), line("EBK,1,x,1,0,0,4800,0,1,0,0,-1")]:
        assert parse(bad) is None
