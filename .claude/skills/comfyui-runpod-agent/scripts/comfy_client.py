#!/usr/bin/env python3
"""
ComfyUI API Client for RunPod
Handles communication with ComfyUI instance running on RunPod
"""

import json
import uuid
import requests
from typing import Dict, List, Optional, Any
from pathlib import Path
import time


class ComfyClient:
    """Client for ComfyUI API on RunPod"""

    def __init__(self, endpoint: str, api_key: Optional[str] = None):
        """
        Initialize ComfyUI client

        Args:
            endpoint: RunPod proxy URL (e.g., https://xxx-8188.proxy.runpod.net)
            api_key: Optional API key for authentication
        """
        self.endpoint = endpoint.rstrip("/")
        self.api_key = api_key
        self.client_id = str(uuid.uuid4())
        self.session = requests.Session()

        if api_key:
            self.session.headers.update({"Authorization": f"Bearer {api_key}"})

    def check_connection(self) -> bool:
        """Check if ComfyUI endpoint is accessible"""
        try:
            response = self.session.get(f"{self.endpoint}/system_stats", timeout=10)
            return response.status_code == 200
        except requests.RequestException:
            return False

    def get_system_stats(self) -> Dict[str, Any]:
        """Get system statistics from ComfyUI"""
        response = self.session.get(f"{self.endpoint}/system_stats")
        response.raise_for_status()
        return response.json()

    def queue_prompt(self, workflow: Dict[str, Any]) -> Dict[str, Any]:
        """
        Queue a prompt/workflow for execution

        Args:
            workflow: ComfyUI workflow JSON

        Returns:
            Response with prompt_id and other metadata
        """
        payload = {"prompt": workflow, "client_id": self.client_id}

        response = self.session.post(
            f"{self.endpoint}/prompt",
            json=payload,
            headers={"Content-Type": "application/json"},
        )
        response.raise_for_status()
        return response.json()

    def get_history(self, prompt_id: str) -> Dict[str, Any]:
        """Get execution history for a prompt"""
        response = self.session.get(f"{self.endpoint}/history/{prompt_id}")
        response.raise_for_status()
        return response.json()

    def get_image(
        self, filename: str, subfolder: str = "", type_: str = "output"
    ) -> bytes:
        """
        Download generated image

        Args:
            filename: Name of the image file
            subfolder: Subfolder path
            type_: Type of image (output, input, temp)

        Returns:
            Image bytes
        """
        params = {"filename": filename, "type": type_}
        if subfolder:
            params["subfolder"] = subfolder

        response = self.session.get(f"{self.endpoint}/view", params=params)
        response.raise_for_status()
        return response.content

    def wait_for_completion(
        self, prompt_id: str, timeout: int = 300, poll_interval: int = 2
    ) -> Dict[str, Any]:
        """
        Wait for prompt execution to complete

        Args:
            prompt_id: ID of the queued prompt
            timeout: Maximum wait time in seconds
            poll_interval: Seconds between status checks

        Returns:
            Complete execution history
        """
        start_time = time.time()

        while time.time() - start_time < timeout:
            history = self.get_history(prompt_id)

            if prompt_id in history:
                prompt_data = history[prompt_id]
                status = prompt_data.get("status", {})

                if status.get("status_str") == "success":
                    return prompt_data
                elif status.get("status_str") == "error":
                    raise RuntimeError(
                        f"Generation failed: {status.get('messages', 'Unknown error')}"
                    )

            time.sleep(poll_interval)

        raise TimeoutError(f"Generation timed out after {timeout} seconds")

    def list_available_models(self) -> List[str]:
        """List available checkpoint models"""
        response = self.session.get(
            f"{self.endpoint}/object_info/CheckpointLoaderSimple"
        )
        response.raise_for_status()
        data = response.json()

        # Extract model names from the response
        if "CheckpointLoaderSimple" in data:
            return data["CheckpointLoaderSimple"]["input"]["required"]["ckpt_name"][0]
        return []

    def interrupt_generation(self) -> Dict[str, Any]:
        """Interrupt current generation"""
        response = self.session.post(f"{self.endpoint}/interrupt")
        response.raise_for_status()
        return response.json()

    def free_memory(self) -> Dict[str, Any]:
        """Free up GPU memory"""
        response = self.session.post(f"{self.endpoint}/free")
        response.raise_for_status()
        return response.json()


class WorkflowBuilder:
    """Helper class to build and modify ComfyUI workflows"""

    def __init__(self, workflow_json: Optional[Dict] = None):
        """
        Initialize workflow builder

        Args:
            workflow_json: Existing workflow to modify, or None for empty
        """
        self.workflow = workflow_json or {}
        self.node_counter = max([int(k) for k in self.workflow.keys()] or [0]) + 1

    @classmethod
    def from_file(cls, filepath: str) -> "WorkflowBuilder":
        """Load workflow from JSON file"""
        with open(filepath, "r") as f:
            workflow = json.load(f)
        return cls(workflow)

    def save(self, filepath: str):
        """Save workflow to JSON file"""
        with open(filepath, "w") as f:
            json.dump(self.workflow, f, indent=2)

    def add_node(
        self, class_type: str, inputs: Dict[str, Any], meta: Optional[Dict] = None
    ) -> str:
        """Add a new node to the workflow"""
        node_id = str(self.node_counter)
        self.node_counter += 1

        self.workflow[node_id] = {
            "inputs": inputs,
            "class_type": class_type,
            "_meta": meta or {"title": class_type},
        }
        return node_id

    def update_node_input(self, node_id: str, input_name: str, value: Any):
        """Update input value of a specific node"""
        if node_id in self.workflow:
            self.workflow[node_id]["inputs"][input_name] = value

    def find_nodes_by_type(self, class_type: str) -> List[str]:
        """Find all nodes of a specific class type"""
        return [
            node_id
            for node_id, node in self.workflow.items()
            if node.get("class_type") == class_type
        ]

    def set_prompt_text(
        self, text: str, node_type: str = "CLIPTextEncode", input_name: str = "text"
    ):
        """Set prompt text for CLIPTextEncode nodes"""
        nodes = self.find_nodes_by_type(node_type)
        for node_id in nodes:
            self.update_node_input(node_id, input_name, text)

    def set_resolution(
        self, width: int, height: int, node_type: str = "EmptyLatentImage"
    ):
        """Set image resolution"""
        nodes = self.find_nodes_by_type(node_type)
        for node_id in nodes:
            self.update_node_input(node_id, "width", width)
            self.update_node_input(node_id, "height", height)

    def set_steps(self, steps: int, node_type: str = "KSampler"):
        """Set sampling steps"""
        nodes = self.find_nodes_by_type(node_type)
        for node_id in nodes:
            self.update_node_input(node_id, "steps", steps)

    def set_seed(self, seed: int, node_type: str = "KSampler"):
        """Set generation seed (-1 for random)"""
        nodes = self.find_nodes_by_type(node_type)
        for node_id in nodes:
            self.update_node_input(node_id, "seed", seed)

    def set_cfg_scale(self, cfg: float, node_type: str = "KSampler"):
        """Set CFG scale"""
        nodes = self.find_nodes_by_type(node_type)
        for node_id in nodes:
            self.update_node_input(node_id, "cfg", cfg)

    def to_dict(self) -> Dict[str, Any]:
        """Return workflow as dictionary"""
        return self.workflow.copy()


# Example usage
if __name__ == "__main__":
    # Example: Connect and check status
    client = ComfyClient(
        endpoint="https://your-pod-id-8188.proxy.runpod.net", api_key="your-api-key"
    )

    if client.check_connection():
        print("✅ Connected to ComfyUI")
        stats = client.get_system_stats()
        print(f"System stats: {stats}")
    else:
        print("❌ Failed to connect")
