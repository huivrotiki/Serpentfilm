---
name: comfyui-runpod-agent
description: "Control ComfyUI image generation on RunPod via OpenClaw agents. Manage workflows, generate images, monitor GPU usage, and handle API integrations."
requires:
  mcp: []
---

# ComfyUI RunPod Agent

Integration between OpenClaw agent system and ComfyUI running on RunPod for AI image generation workflows.

## Purpose

Enable OpenClaw agents to:
- Connect to ComfyUI API on RunPod
- Execute image generation workflows
- Monitor generation status and GPU usage
- Manage workflow templates
- Handle batch processing

## When to Use

Use this skill when:
- Creating a new OpenClaw agent for image generation
- Integrating ComfyUI workflows into agent responses
- Automating image generation pipelines
- Managing RunPod GPU instances
- Processing workflow templates from external sources

## Prerequisites

- Active RunPod instance with ComfyUI
- ComfyUI API endpoint URL
- API key for RunPod (stored in `.env`)
- OpenClaw 2.0 system running

## Core Components

### 1. API Client (`scripts/comfy_client.py`)

Handles all communication with ComfyUI API:
- Connect to RunPod endpoint
- Queue prompt requests
- Check generation status
- Retrieve output images
- Monitor system resources

### 2. Workflow Manager (`scripts/workflow_builder.py`)

Manages ComfyUI workflows:
- Load workflow templates
- Modify parameters (prompt, seed, steps, etc.)
- Validate workflow structure
- Save custom workflows

### 3. Integration Module

OpenClaw agent integration:
- Agent class definition
- REST API endpoints
- Telegram bot commands
- Error handling

## API Endpoints (ComfyUI)

### Base URL
```
https://{pod-id}-{port}.proxy.runpod.net/
```

### Key Endpoints

**Queue Prompt**
```http
POST /prompt
Content-Type: application/json

{
  "prompt": {workflow_json},
  "client_id": "unique_client_id"
}
```

**Get History**
```http
GET /history/{prompt_id}
```

**Get Image**
```http
GET /view?filename={image_name}&type=output
```

**System Status**
```http
GET /system_stats
```

## Workflow Structure

ComfyUI workflows are JSON objects representing node graphs:

```json
{
  "1": {
    "inputs": {
      "text": "masterpiece, best quality, 1girl",
      "clip": ["4", 1]
    },
    "class_type": "CLIPTextEncode",
    "_meta": {"title": "CLIP Text Encode (Prompt)"}
  },
  "2": {
    "inputs": {
      "width": 512,
      "height": 768,
      "batch_size": 1
    },
    "class_type": "EmptyLatentImage",
    "_meta": {"title": "Empty Latent Image"}
  }
}
```

## Common Workflow Nodes

| Node | Purpose | Key Inputs |
|------|---------|------------|
| `CheckpointLoaderSimple` | Load model | `ckpt_name` |
| `CLIPTextEncode` | Encode prompt | `text`, `clip` |
| `KSampler` | Generate image | `model`, `seed`, `steps`, `cfg`, `sampler_name`, `scheduler`, `positive`, `negative`, `latent_image` |
| `VAEDecode` | Decode latent | `samples`, `vae` |
| `SaveImage` | Save output | `filename_prefix`, `images` |
| `EmptyLatentImage` | Create latent | `width`, `height`, `batch_size` |

## Integration with OpenClaw

### Agent Configuration

```json
{
  "domain": "comfy",
  "name": "ComfyUI Generator",
  "system_prompt": "You are an AI image generation specialist using ComfyUI on RunPod. Help users create images by constructing and executing ComfyUI workflows. You can modify prompts, adjust parameters, and manage the generation process.",
  "model": "claude-opus-4-5-20251101",
  "temperature": 0.7,
  "max_tokens": 4096
}
```

### REST API Endpoints

**Create Agent**
```http
POST /api/agents
Content-Type: application/json

{
  "domain": "comfy",
  "name": "ComfyUI Generator",
  "system_prompt": "...",
  "model": "claude-opus-4-5-20251101"
}
```

**Generate Image**
```http
POST /api/agents/comfy/message
Content-Type: application/json

{
  "domain": "comfy",
  "message": "Generate an image of a futuristic city with neon lights, cyberpunk style"
}
```

### Telegram Commands

```
/comfy_generate <prompt> - Generate image from text
/comfy_status - Check generation status
/comfy_workflows - List available workflows
/comfy_models - List available models
```

## Usage Examples

### Example 1: Simple txt2img

```python
from scripts.comfy_client import ComfyClient

client = ComfyClient(
    endpoint="https://xxx-8188.proxy.runpod.net",
    api_key="your_api_key"
)

workflow = client.load_workflow("txt2img_base")
workflow.set_prompt("beautiful landscape, mountains, sunset")
workflow.set_resolution(1024, 1024)
workflow.set_steps(30)

result = client.queue_prompt(workflow)
print(f"Generated: {result['images'][0]}")
```

### Example 2: Batch Processing

```python
prompts = [
    "portrait of a wizard",
    "futuristic robot",
    "fantasy castle"
]

for prompt in prompts:
    workflow = client.create_workflow()
    workflow.set_prompt(prompt)
    client.queue_prompt(workflow)
```

### Example 3: Agent Message

```bash
curl -X POST http://localhost:8000/api/agents/comfy/message \
  -H "Content-Type: application/json" \
  -d '{
    "domain": "comfy",
    "message": "Create a cyberpunk portrait with neon blue and pink colors, 1024x1024"
  }'
```

## Error Handling

Common errors and solutions:

| Error | Cause | Solution |
|-------|-------|----------|
| `Connection refused` | RunPod not running | Start the pod |
| `Prompt failed` | Invalid workflow | Check workflow JSON |
| `Out of memory` | Batch too large | Reduce batch size or resolution |
| `Model not found` | Wrong checkpoint name | Check available models |

## Environment Variables

```bash
# .env file
COMFYUI_ENDPOINT=https://xxx-8188.proxy.runpod.net
COMFYUI_API_KEY=your_runpod_api_key
COMFY_OUTPUT_DIR=./outputs
COMFY_WORKFLOW_DIR=./workflows
```

## References

- `references/comfyui_api.md` - Full ComfyUI API documentation
- `references/runpod_setup.md` - RunPod configuration guide
- `references/workflow_templates.md` - Pre-built workflow templates
- `references/models_reference.md` - Available models and checkpoints

## Scripts

- `scripts/comfy_client.py` - Main API client
- `scripts/workflow_builder.py` - Workflow construction
- `scripts/batch_processor.py` - Batch generation handler

## Known Limitations

- Maximum file size: 50MB per image
- Concurrent requests limited by GPU VRAM
- RunPod pods may need warmup after idle
- Workflow validation is basic (manual checking needed)

## Best Practices

1. Always check if RunPod instance is running before requests
2. Use appropriate resolution for GPU (512, 768, 1024)
3. Set reasonable step counts (20-50)
4. Save successful workflows as templates
5. Monitor GPU usage for cost optimization
6. Handle errors gracefully with retries

## Support

For issues:
1. Check RunPod dashboard for pod status
2. Verify API endpoint connectivity
3. Review ComfyUI logs on RunPod
4. Check workflow JSON validity
