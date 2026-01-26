function calculateTotal( 
items):
    total = 0
    for item in items:
        total += item['price'] * item['quantity']
    return total    

# Example usage:
items = [
    {'name': 'apple', 'price': 1.0, 'quantity': 2},
    {'name': 'banana', 'price': 0.5, 'quantity': 3},
    {'name': 'orange', 'price': 1.2, 'quantity': 1}
] 
