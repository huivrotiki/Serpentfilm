# Workflow Templates

Pre-built ComfyUI workflow templates for common use cases.

## Template: txt2img_base

Basic text-to-image generation.

```json
{
  "1": {
    "inputs": {
      "ckpt_name": "model.safetensors"
    },
    "class_type": "CheckpointLoaderSimple",
    "_meta": {
      "title": "Load Checkpoint"
    }
  },
  "2": {
    "inputs": {
      "text": "masterpiece, best quality, 1girl, standing",
      "clip": [
        "1",
        1
      ]
    },
    "class_type": "CLIPTextEncode",
    "_meta": {
      "title": "CLIP Text Encode (Positive)"
    }
  },
  "3": {
    "inputs": {
      "text": "bad quality, worst quality, blurry",
      "clip": [
        "1",
        1
      ]
    },
    "class_type": "CLIPTextEncode",
    "_meta": {
      "title": "CLIP Text Encode (Negative)"
    }
  },
  "4": {
    "inputs": {
      "width": 512,
      "height": 768,
      "batch_size": 1
    },
    "class_type": "EmptyLatentImage",
    "_meta": {
      "title": "Empty Latent Image"
    }
  },
  "5": {
    "inputs": {
      "seed": -1,
      "steps": 30,
      "cfg": 7.5,
      "sampler_name": "dpmpp_2m",
      "scheduler": "karras",
      "denoise": 1,
      "model": [
        "1",
        0
      ],
      "positive": [
        "2",
        0
      ],
      "negative": [
        "3",
        0
      ],
      "latent_image": [
        "4",
        0
      ]
    },
    "class_type": "KSampler",
    "_meta": {
      "title": "KSampler"
    }
  },
  "6": {
    "inputs": {
      "samples": [
        "5",
        0
      ],
      "vae": [
        "1",
        2
      ]
    },
    "class_type": "VAEDecode",
    "_meta": {
      "title": "VAE Decode"
    }
  },
  "7": {
    "inputs": {
      "filename_prefix": "ComfyUI",
      "images": [
        "6",
        0
      ]
    },
    "class_type": "SaveImage",
    "_meta": {
      "title": "Save Image"
    }
  }
}
```

**Usage:**
```python
builder = WorkflowBuilder.from_file("workflows/txt2img_base.json")
builder.set_prompt("your custom prompt here")
builder.set_resolution(1024, 1024)
builder.set_steps(30)
```

## Template: img2img_base

Image-to-image transformation.

```json
{
  "1": {
    "inputs": {
      "ckpt_name": "model.safetensors"
    },
    "class_type": "CheckpointLoaderSimple"
  },
  "2": {
    "inputs": {
      "image": "input_image.png",
      "upload": "image"
    },
    "class_type": "LoadImage"
  },
  "3": {
    "inputs": {
      "text": "masterpiece, best quality",
      "clip": ["1", 1]
    },
    "class_type": "CLIPTextEncode"
  },
  "4": {
    "inputs": {
      "text": "bad quality, worst quality",
      "clip": ["1", 1]
    },
    "class_type": "CLIPTextEncode"
  },
  "5": {
    "inputs": {
      "pixels": ["2", 0],
      "vae": ["1", 2]
    },
    "class_type": "VAEEncode"
  },
  "6": {
    "inputs": {
      "seed": -1,
      "steps": 30,
      "cfg": 7.5,
      "sampler_name": "dpmpp_2m",
      "scheduler": "karras",
      "denoise": 0.75,
      "model": ["1", 0],
      "positive": ["3", 0],
      "negative": ["4", 0],
      "latent_image": ["5", 0]
    },
    "class_type": "KSampler"
  },
  "7": {
    "inputs": {
      "samples": ["6", 0],
      "vae": ["1", 2]
    },
    "class_type": "VAEDecode"
  },
  "8": {
    "inputs": {
      "filename_prefix": "img2img",
      "images": ["7", 0]
    },
    "class_type": "SaveImage"
  }
}
```

**Key Parameters:**
- `denoise`: 0.0-1.0 (0 = no change, 1 = complete regeneration)
- Upload input image via `/upload/image` endpoint first

## Template: upscale_4x

4x image upscaling.

```json
{
  "1": {
    "inputs": {
      "image": "input.png",
      "upload": "image"
    },
    "class_type": "LoadImage"
  },
  "2": {
    "inputs": {
      "upscale_model": "4x-UltraSharp.pth"
    },
    "class_type": "UpscaleModelLoader"
  },
  "3": {
    "inputs": {
      "upscale_model": ["2", 0],
      "image": ["1", 0]
    },
    "class_type": "ImageUpscaleWithModel"
  },
  "4": {
    "inputs": {
      "filename_prefix": "upscaled",
      "images": ["3", 0]
    },
    "class_type": "SaveImage"
  }
}
```

**Models:**
- `4x-UltraSharp.pth` - Sharp upscaling
- `4x-AnimeSharp.pth` - For anime/cartoon
- `4x_NMKD-Superscale-SP_178000_G.pth` - General purpose

## Template: controlnet_canny

ControlNet with Canny edge detection.

```json
{
  "1": {
    "inputs": {
      "ckpt_name": "model.safetensors"
    },
    "class_type": "CheckpointLoaderSimple"
  },
  "2": {
    "inputs": {
      "image": "pose_reference.png",
      "upload": "image"
    },
    "class_type": "LoadImage"
  },
  "3": {
    "inputs": {
      "low_threshold": 0.2,
      "high_threshold": 0.8,
      "image": ["2", 0]
    },
    "class_type": "CannyEdgePreprocessor"
  },
  "4": {
    "inputs": {
      "control_net_name": "control_v11p_sd15_canny.pth"
    },
    "class_type": "ControlNetLoader"
  },
  "5": {
    "inputs": {
      "text": "masterpiece, best quality, 1girl",
      "clip": ["1", 1]
    },
    "class_type": "CLIPTextEncode"
  },
  "6": {
    "inputs": {
      "text": "bad quality, worst quality",
      "clip": ["1", 1]
    },
    "class_type": "CLIPTextEncode"
  },
  "7": {
    "inputs": {
      "strength": 1.0,
      "start_percent": 0,
      "end_percent": 1,
      "positive": ["5", 0],
      "negative": ["6", 0],
      "control_net": ["4", 0],
      "image": ["3", 0]
    },
    "class_type": "ControlNetApply"
  },
  "8": {
    "inputs": {
      "width": 512,
      "height": 768,
      "batch_size": 1
    },
    "class_type": "EmptyLatentImage"
  },
  "9": {
    "inputs": {
      "seed": -1,
      "steps": 30,
      "cfg": 7.5,
      "sampler_name": "dpmpp_2m",
      "scheduler": "karras",
      "denoise": 1,
      "model": ["1", 0],
      "positive": ["7", 0],
      "negative": ["7", 1],
      "latent_image": ["8", 0]
    },
    "class_type": "KSampler"
  },
  "10": {
    "inputs": {
      "samples": ["9", 0],
      "vae": ["1", 2]
    },
    "class_type": "VAEDecode"
  },
  "11": {
    "inputs": {
      "filename_prefix": "controlnet",
      "images": ["10", 0]
    },
    "class_type": "SaveImage"
  }
}
```

**ControlNet Models:**
- `control_v11p_sd15_canny.pth` - Canny edges
- `control_v11p_sd15_openpose.pth` - Pose detection
- `control_v11p_sd15_depth.pth` - Depth maps
- `control_v11p_sd15_scribble.pth` - Scribbles

## Customizing Templates

### Change Resolution
```python
builder.set_resolution(1024, 1024)
```

### Adjust Steps
```python
builder.set_steps(50)  # Higher = more quality, slower
```

### Modify CFG Scale
```python
builder.set_cfg_scale(8.0)  # 7-12 typical range
```

### Set Seed
```python
builder.set_seed(12345)  # Specific seed for reproducibility
builder.set_seed(-1)     # Random seed
```

### Batch Size
Edit `EmptyLatentImage` node:
```json
{
  "inputs": {
    "width": 512,
    "height": 768,
    "batch_size": 4
  }
}
```

## Saving Custom Templates

```python
# Modify base template
builder = WorkflowBuilder.from_file("workflows/txt2img_base.json")
builder.set_steps(50)
builder.set_cfg_scale(8.0)

# Save as new template
builder.save("workflows/my_custom_template.json")
```
