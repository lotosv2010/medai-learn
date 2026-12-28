"""直接运行打印版本；被 import 时什么都不做。"""

VERSION = "0.1.0"


def main() -> None:
    print(f"druglabel {VERSION}")


if __name__ == "__main__":
    main()
