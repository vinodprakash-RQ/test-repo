def greet(name):
    """Return a greeting for name, using "world" when it is empty."""
    return f"Hello, {name or 'world'}!"
