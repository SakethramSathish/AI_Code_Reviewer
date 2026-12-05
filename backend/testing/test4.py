def compute_stats(values):
    total = sum(values)
    avg = total / len(values)
    import numpy as np   # noqa: E402 (flake8 will warn about late import)
    return avg
    print("This will never run")  # unreachable

def run():
    result = compute_stats([1,2,3,4])
    return "Average is " + result   # ❌ type error: str + float

print(run())
