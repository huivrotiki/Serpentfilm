#!/usr/bin/env python3
"""
Batch Processor for ComfyUI Workflows
Handles multiple image generations in batch
"""

import json
import time
from typing import List, Dict, Any, Optional
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
import logging

from .comfy_client import ComfyClient, WorkflowBuilder

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class BatchProcessor:
    """Process multiple workflows in batch"""

    def __init__(self, client: ComfyClient, output_dir: str = "./outputs"):
        """
        Initialize batch processor

        Args:
            client: ComfyClient instance
            output_dir: Directory to save generated images
        """
        self.client = client
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(exist_ok=True)
        self.results = []

    def process_single(
        self,
        workflow: Dict[str, Any],
        filename: Optional[str] = None,
        wait: bool = True,
        timeout: int = 300,
    ) -> Dict[str, Any]:
        """
        Process a single workflow

        Args:
            workflow: ComfyUI workflow JSON
            filename: Custom filename for output
            wait: Whether to wait for completion
            timeout: Timeout in seconds

        Returns:
            Result dictionary with metadata
        """
        try:
            # Queue the prompt
            response = self.client.queue_prompt(workflow)
            prompt_id = response["prompt_id"]

            logger.info(f"Queued prompt: {prompt_id}")

            if not wait:
                return {
                    "prompt_id": prompt_id,
                    "status": "queued",
                    "filename": filename,
                }

            # Wait for completion
            history = self.client.wait_for_completion(prompt_id, timeout)

            # Download outputs
            outputs = history.get("outputs", {})
            saved_files = []

            for node_id, node_output in outputs.items():
                if "images" in node_output:
                    for img in node_output["images"]:
                        img_data = self.client.get_image(
                            img["filename"], img.get("subfolder", ""), img["type"]
                        )

                        # Save image
                        save_name = filename or img["filename"]
                        save_path = self.output_dir / save_name

                        with open(save_path, "wb") as f:
                            f.write(img_data)

                        saved_files.append(str(save_path))
                        logger.info(f"Saved: {save_path}")

            return {
                "prompt_id": prompt_id,
                "status": "completed",
                "filename": filename,
                "outputs": saved_files,
                "history": history,
            }

        except Exception as e:
            logger.error(f"Error processing workflow: {e}")
            return {"status": "error", "error": str(e), "filename": filename}

    def process_batch(
        self, workflows: List[Dict[str, Any]], max_workers: int = 2, delay: float = 1.0
    ) -> List[Dict[str, Any]]:
        """
        Process multiple workflows in parallel

        Args:
            workflows: List of workflow dictionaries
            max_workers: Maximum parallel workers
            delay: Delay between submissions (seconds)

        Returns:
            List of results
        """
        results = []

        with ThreadPoolExecutor(max_workers=max_workers) as executor:
            futures = {}

            for i, workflow_data in enumerate(workflows):
                if isinstance(workflow_data, dict) and "workflow" in workflow_data:
                    workflow = workflow_data["workflow"]
                    filename = workflow_data.get("filename")
                else:
                    workflow = workflow_data
                    filename = None

                future = executor.submit(self.process_single, workflow, filename)
                futures[future] = i

                # Add delay to avoid overwhelming the API
                time.sleep(delay)

            # Collect results
            for future in as_completed(futures):
                idx = futures[future]
                try:
                    result = future.result()
                    results.append((idx, result))
                    logger.info(f"Completed workflow {idx + 1}/{len(workflows)}")
                except Exception as e:
                    logger.error(f"Workflow {idx + 1} failed: {e}")
                    results.append((idx, {"status": "error", "error": str(e)}))

        # Sort by original order
        results.sort(key=lambda x: x[0])
        return [r[1] for r in results]

    def process_prompts_batch(
        self, base_workflow: Dict[str, Any], prompts: List[str], max_workers: int = 2
    ) -> List[Dict[str, Any]]:
        """
        Process same workflow with different prompts

        Args:
            base_workflow: Base workflow template
            prompts: List of text prompts
            max_workers: Maximum parallel workers

        Returns:
            List of results
        """
        workflows = []

        for i, prompt in enumerate(prompts):
            builder = WorkflowBuilder(base_workflow.copy())
            builder.set_prompt_text(prompt)
            builder.set_seed(-1)  # Random seed for each

            workflows.append(
                {"workflow": builder.to_dict(), "filename": f"generation_{i:04d}.png"}
            )

        return self.process_batch(workflows, max_workers)

    def get_status_report(self) -> Dict[str, Any]:
        """Get report of all processed batches"""
        completed = sum(1 for r in self.results if r.get("status") == "completed")
        failed = sum(1 for r in self.results if r.get("status") == "error")

        return {
            "total": len(self.results),
            "completed": completed,
            "failed": failed,
            "success_rate": completed / len(self.results) if self.results else 0,
        }


# Example usage
if __name__ == "__main__":
    client = ComfyClient(
        endpoint="https://your-pod-id-8188.proxy.runpod.net", api_key="your-api-key"
    )

    processor = BatchProcessor(client, output_dir="./batch_outputs")

    # Example: Process multiple prompts
    base_workflow = WorkflowBuilder.from_file("workflows/txt2img_base.json").to_dict()
    prompts = [
        "a beautiful sunset over mountains",
        "futuristic city at night",
        "portrait of a medieval knight",
    ]

    results = processor.process_prompts_batch(base_workflow, prompts)
    print(f"Results: {results}")
