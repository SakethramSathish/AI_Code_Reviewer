def factorial(n: int) -> int:
    """Return n! recursively."""
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(5))
