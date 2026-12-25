"""打印当前解释器位置与版本：对照「全局 python」与「uv run python」用。"""

import sys

print("executable:", sys.executable)
print("version   :", sys.version)
