"""scripts 包的初始化：import scripts 或 python -m scripts 时执行一次。"""

from .hello import VERSION, main

PACKAGE_NAME: str = "scripts"
__all__ = ["PACKAGE_NAME", "VERSION", "main"]

print(f"[init] {PACKAGE_NAME} 包已加载")
