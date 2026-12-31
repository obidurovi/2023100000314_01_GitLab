import pytest
from division import divide


def test_divide():
    assert divide(10, 2) == 5


def test_negative():
    assert divide(-10, 2) == -5


def test_zero_division():
    with pytest.raises(ZeroDivisionError):
        divide(10, 0)
