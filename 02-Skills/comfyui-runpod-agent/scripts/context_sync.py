#!/usr/bin/env python3
"""
Context Sync Manager for OpenClaw
Automatically tracks and updates knowledge base changes
"""

import os
import hashlib
import yaml
from pathlib import Path
from typing import Dict, List, Set
from datetime import datetime


class ContextSync:
    """Manages context synchronization from knowledge base"""

    def __init__(self, config_path: str = None):
        self.config_path = config_path or self._find_config()
        self.config = self._load_config()
        self.changed_files: Set[str] = set()

    def _find_config(self) -> str:
        """Find context sync config"""
        # Check in skill directory
        skill_dir = Path(__file__).parent.parent
        config_file = skill_dir / ".context_sync.yaml"
        if config_file.exists():
            return str(config_file)

        # Check in workspace root
        workspace = Path("/Users/work/AI-Workspace copy")
        config_file = workspace / ".context_sync.yaml"
        if config_file.exists():
            return str(config_file)

        return str(skill_dir / ".context_sync.yaml")

    def _load_config(self) -> Dict:
        """Load sync configuration"""
        if not os.path.exists(self.config_path):
            return self._default_config()

        with open(self.config_path, "r") as f:
            return yaml.safe_load(f) or self._default_config()

    def _default_config(self) -> Dict:
        """Default configuration"""
        return {
            "WATCH_FILES": [
                "/Users/work/AI-Workspace copy/openclaw-production-LAST-VERSION-CLAW/.env",
                "/Users/work/AI-Workspace copy/openclaw-production-LAST-VERSION-CLAW/QUICK_START_2.0.md",
                "/Users/work/AI-Workspace copy/openclaw-production-LAST-VERSION-CLAW/CLAUDE.md",
            ],
            "AUTO_LOAD_SKILLS": [
                "telegram-automation",
                "youtube-downloader",
                "comfyui-runpod-agent",
            ],
            "REFRESH_INTERVAL": 5,
            "LAST_SYNC": "",
            "FILE_CHECKSUMS": {},
        }

    def _calculate_checksum(self, filepath: str) -> str:
        """Calculate MD5 checksum of file"""
        try:
            with open(filepath, "rb") as f:
                return hashlib.md5(f.read()).hexdigest()
        except Exception:
            return ""

    def check_for_changes(self) -> bool:
        """
        Check if any watched files have changed
        Returns True if changes detected
        """
        self.changed_files.clear()
        old_checksums = self.config.get("FILE_CHECKSUMS", {})
        new_checksums = {}

        for filepath in self.config.get("WATCH_FILES", []):
            if not os.path.exists(filepath):
                continue

            current_hash = self._calculate_checksum(filepath)
            new_checksums[filepath] = current_hash

            # Check if file changed
            if filepath in old_checksums:
                if old_checksums[filepath] != current_hash:
                    self.changed_files.add(filepath)
            else:
                # New file
                self.changed_files.add(filepath)

        # Update config
        if self.changed_files:
            self.config["FILE_CHECKSUMS"] = new_checksums
            self.config["LAST_SYNC"] = datetime.now().isoformat()
            self._save_config()
            return True

        return False

    def _save_config(self):
        """Save updated configuration"""
        with open(self.config_path, "w") as f:
            yaml.dump(self.config, f, default_flow_style=False)

    def get_changed_files(self) -> List[str]:
        """Get list of changed files since last sync"""
        return list(self.changed_files)

    def force_refresh(self):
        """Force refresh all checksums"""
        self.config["FILE_CHECKSUMS"] = {}
        self._save_config()
        return self.check_for_changes()

    def get_context_summary(self) -> str:
        """Get summary of current context"""
        lines = [
            "📊 Context Sync Status",
            f"Last sync: {self.config.get('LAST_SYNC', 'Never')}",
            f"Watched files: {len(self.config.get('WATCH_FILES', []))}",
            f"Changed files: {len(self.changed_files)}",
            "",
        ]

        if self.changed_files:
            lines.append("📝 Recently changed:")
            for f in self.changed_files:
                lines.append(f"  - {Path(f).name}")

        return "\n".join(lines)


# Global instance
_sync_instance = None


def get_sync_manager() -> ContextSync:
    """Get or create context sync manager"""
    global _sync_instance
    if _sync_instance is None:
        _sync_instance = ContextSync()
    return _sync_instance


def check_context_update() -> Dict:
    """
    Check if context needs updating
    Returns dict with status and changed files
    """
    sync = get_sync_manager()
    has_changes = sync.check_for_changes()

    return {
        "has_changes": has_changes,
        "changed_files": sync.get_changed_files(),
        "summary": sync.get_context_summary(),
    }


if __name__ == "__main__":
    # Test sync
    result = check_context_update()
    print(result["summary"])

    if result["has_changes"]:
        print("\n✅ Changes detected! Context updated.")
    else:
        print("\n✓ No changes detected.")
