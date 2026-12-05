def divide(a: int, b: int):
    print("Dividing now...")
    return a / b   # ❌ ZeroDivisionError potential, but static tools won't catch this

def process():
    x = "10"
    y = divide(x, 2)   # ❌ mypy: expected int, got str
    print("Result:", y)

process()
