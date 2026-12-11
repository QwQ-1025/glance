#!/bin/sh
# Run on the computer that will host the local Glance backend.
exec /usr/bin/env python3 - <<'PY'
from getpass import getpass
from pathlib import Path
import os
import tempfile

target = Path.home() / ".config" / "glance" / "deepseek.key"
try:
    with open("/dev/tty", "w") as tty:
        tty.write("Glance · Configure the DeepSeek key for local use\n")
        tty.write("The key is stored privately in your home folder. Press Return without a key to cancel.\n")
        tty.flush()
        value = getpass("DeepSeek API key (hidden): ", stream=tty).strip()
    if not value:
        raise SystemExit("Cancelled.")
    if not value.isascii() or any(c.isspace() for c in value):
        raise SystemExit("Invalid key format.")
    target.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    with tempfile.NamedTemporaryFile(dir=target.parent, prefix=".new-key-", delete=False) as tmp:
        os.fchmod(tmp.fileno(), 0o600)
        tmp.write(value.encode("ascii"))
    os.replace(tmp.name,target)
    print("Saved. Glance can now read the key locally.")
except (OSError, EOFError, KeyboardInterrupt):
    raise SystemExit("Open this file in Terminal to enter the key privately.")
PY
