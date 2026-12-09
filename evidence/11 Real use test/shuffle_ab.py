"""Shuffle two statements into A and B for blind judging.

Usage: python3 shuffle_ab.py <apply.txt> <chat.txt>
Writes A.txt, B.txt and "key - do not open.txt" next to the first input file.
It prints nothing about which is which.
"""
import pathlib
import random
import re
import sys


def clean(text):
    # Plain text only: no markdown marks, single spaces, paragraphs kept.
    text = re.sub(r"[*_#>`]", "", text)
    paras = [" ".join(p.split()) for p in re.split(r"\n\s*\n", text)]
    return "\n\n".join(p for p in paras if p) + "\n"


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    apply_path, chat_path = (pathlib.Path(p) for p in sys.argv[1:])
    texts = {"Apply": clean(apply_path.read_text(encoding="utf-8")),
             "Chat": clean(chat_path.read_text(encoding="utf-8"))}
    order = ["Apply", "Chat"]
    random.SystemRandom().shuffle(order)
    out = apply_path.parent
    for label, source in zip("AB", order):
        (out / f"{label}.txt").write_text(texts[source], encoding="utf-8")
    (out / "key - do not open.txt").write_text(
        f"A = {order[0]}\nB = {order[1]}\n", encoding="utf-8")
    print(f"Wrote A.txt, B.txt and the key in {out}. Don't open the key until you've judged.")


if __name__ == "__main__":
    main()
