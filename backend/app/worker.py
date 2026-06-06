from __future__ import annotations

import os
import time

from .pipeline import rebuild_pipeline


if __name__ == "__main__":
    interval = int(os.getenv("VOM_REFRESH_SECONDS", "1800"))
    while True:
        rebuild_pipeline(notes="worker refresh loop")
        time.sleep(interval)
