import math

def add(a,b):
    return a +  b

def area_of_circle(r):
    return math.pi * r * r

def greet(name: str):
    print("Hello " + name)

x = add(10,"20")     # ❌ Type error: adding int + str
y  =  area_of_circle(5)    # spacing issues for flake8
greet("Saketh")

print(   x  ,y    )  # weird spacing (flake8)
