# ComfyUI API Reference

Complete reference for ComfyUI REST API endpoints when running on RunPod.

## Base URL

```
https://{pod-id}-{port}.proxy.runpod.net/
```

Example:
```
https://abc123-8188.proxy.runpod.net/
```

## Authentication

Most ComfyUI instances on RunPod don't require authentication by default. If enabled:

```http
Authorization: Bearer {api_key}
```

## Endpoints

### System

#### GET /system_stats
Get system statistics and GPU info.

**Response:**
```json
{
  "system": {
    "os": "Linux",
    "python_version": "3.10.12",
    "pytorch_version": "2.0.1+cu118"
  },
  "devices": [
    {
      "name": "NVIDIA A100",
      "type": "cuda",
      "index": 0,
      "vram_total": 42949672960,
      "vram_free": 32212254720
    }
  ]
}
```

### Prompt Queue

#### POST /prompt
Queue a new generation prompt.

**Request:**
```json
{
  "prompt": {
    "1": {
      "inputs": {
        "ckpt_name": "model.safetensors"
      },
      "class_type": "CheckpointLoaderSimple"
    },
    "2": {
      "inputs": {
        "text": "masterpiece, best quality",
        "clip": ["1", 1]
      },
      "class_type": "CLIPTextEncode"
    }
  },
  "client_id": "uuid-string",
  "extra_data": {}
}
```

**Response:**
```json
{
  "prompt_id": "uuid-prompt-id",
  "number": 1,
  "node_errors": {}
}
```

#### GET /queue
Get current queue status.

**Response:**
```json
{
  "queue_running": [
    ["prompt_id", {"prompt": {...}, ...}]
  ],
  "queue_pending": []
}
```

### History

#### GET /history
Get all execution history.

#### GET /history/{prompt_id}
Get history for specific prompt.

**Response:**
```json
{
  "prompt_id": {
    "prompt": [...],
    "outputs": {
      "node_id": {
        "images": [
          {
            "filename": "ComfyUI_00001_.png",
            "subfolder": "",
            "type": "output"
          }
        ]
      }
    },
    "status": {
      "status_str": "success",
      "completed": true,
      "messages": [...]
    }
  }
}
```

### Images

#### GET /view
Get image file.

**Parameters:**
- `filename` (required): Image filename
- `type`: `output`, `input`, or `temp`
- `subfolder`: Subdirectory path

#### POST /upload/image
Upload input image.

**Request:** Multipart form-data with image file.

**Response:**
```json
{
  "name": "uploaded_image.png",
  "type": "input",
  "subfolder": ""
}
```

### Control

#### POST /interrupt
Interrupt current generation.

#### POST /free
Free GPU memory and clear cache.

### Object Info

#### GET /object_info
Get info about all available nodes.

#### GET /object_info/{node_class}
Get info about specific node type.

**Example:** `/object_info/CheckpointLoaderSimple`

**Response:**
```json
{
  "CheckpointLoaderSimple": {
    "input": {
      "required": {
        "ckpt_name": [["model1.safetensors", "model2.safetensors"]]
      }
    },
    "output": ["MODEL", "CLIP", "VAE"],
    "output_is_list": [false, false, false],
    "output_name": ["MODEL", "CLIP", "VAE"]
  }
}
```

## WebSocket API

For real-time updates, connect to WebSocket:

```javascript
ws = new WebSocket('wss://{pod-id}-{port}.proxy.runpod.net/ws?clientId={client_id}')

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data)
  // Handle messages
}
```

### Message Types

#### Executing
```json
{
  "type": "executing",
  "data": {
    "node": "node_id",
    "prompt_id": "prompt_id"
  }
}
```

#### Progress
```json
{
  "type": "progress",
  "data": {
    "value": 10,
    "max": 20
  }
}
```

#### Executed
```json
{
  "type": "executed",
  "data": {
    "node": "node_id",
    "output": {...},
    "prompt_id": "prompt_id"
  }
}
```

#### Status
```json
{
  "type": "status",
  "data": {
    "status": {
      "exec_info": {
        "queue_remaining": 0
      }
    }
  }
}
```

## Common Node Classes

### Loaders
- `CheckpointLoaderSimple` - Load checkpoint models
- `UNETLoader` - Load UNET models
- `CLIPLoader` - Load CLIP models
- `VAELoader` - Load VAE models
- `ControlNetLoader` - Load ControlNet models
- `UpscaleModelLoader` - Load upscalers

### Conditioning
- `CLIPTextEncode` - Encode text prompts
- `CLIPSetLastLayer` - Set CLIP layer
- `ConditioningAverage` - Average conditionings
- `ConditioningCombine` - Combine conditionings

### Sampling
- `KSampler` - Main sampler node
- `KSamplerAdvanced` - Advanced sampler with more options

### Images
- `EmptyLatentImage` - Create empty latent
- `LatentUpscale` - Upscale latent
- `LatentUpscaleBy` - Upscale by factor
- `VAEDecode` - Decode latent to image
- `VAEEncode` - Encode image to latent
- `SaveImage` - Save output image
- `PreviewImage` - Preview without saving

### Utils
- `Reroute` - Route connections
- `Note` - Add comments
- `PrimitiveNode` - Pass through values
