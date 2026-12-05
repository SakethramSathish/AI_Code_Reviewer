def square(n):
  result = n*n
  return  result

def bad_indent():
        x = 10
        y=20
        return x+y

def unused_example():
    a = 10
    b = 20
    c = a + b   # c never used
    print("Done")

square("4")   # ❌ incorrect argument type (string)
