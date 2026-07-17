# Consistent Character Workflow

Workflow для создания консистентных персонажей с сохранением внешности.

## Методы

### 1. InstantID (рекомендуемый)
Быстрая идентификация лица, не требует lora.

### 2. IPAdapter + FaceID
Более гибкий метод, передаёт лицо + стиль.

---

## Workflow: instantid_portrait

```json
{
  "1": {
    "inputs": { "ckpt_name": "flux1-dev.safetensors" },
    "class_type": "CheckpointLoaderSimple",
    "_meta": { "title": "Load Checkpoint (Flux)" }
  },
  "2": {
    "inputs": {
      "image": "face_ref.png",
      "upload": "image"
    },
    "class_type": "LoadImage",
    "_meta": { "title": "Load Face Reference" }
  },
  "3": {
    "inputs": {
      "model": ["1", 0],
      "face_image": ["2", 0]
    },
    "class_type": "InstantIDFaceAnalysis",
    "_meta": { "title": "InstantID Face Analysis" }
  },
  "4": {
    "inputs": {
      "model": ["1", 0],
      "insightface": ["3", 0],
      "face_image": ["2", 0],
      "weight": 0.8,
      "noise": 0.3
    },
    "class_type": "InstantIDModelInject",
    "_meta": { "title": "InstantID Model Inject" }
  },
  "5": {
    "inputs": {
      "text": "portrait of a woman, detailed face, professional photography, 4k",
      "clip": ["1", 1]
    },
    "class_type": "CLIPTextEncode",
    "_meta": { "title": "Positive Prompt" }
  },
  "6": {
    "inputs": {
      "text": "blurry, low quality, deformed, bad anatomy",
      "clip": ["1", 1]
    },
    "class_type": "CLIPTextEncode",
    "_meta": { "title": "Negative Prompt" }
  },
  "7": {
    "inputs": {
      "width": 512,
      "height": 768,
      "batch_size": 1
    },
    "class_type": "EmptyLatentImage",
    "_meta": { "title": "Empty Latent" }
  },
  "8": {
    "inputs": {
      "seed": -1,
      "steps": 25,
      "cfg": 3.5,
      "sampler_name": "euler",
      "scheduler": "normal",
      "denoise": 1,
      "model": ["4", 0],
      "positive": ["5", 0],
      "negative": ["6", 0],
      "latent_image": ["7", 0]
    },
    "class_type": "KSampler",
    "_meta": { "title": "KSampler" }
  },
  "9": {
    "inputs": {
      "samples": ["8", 0],
      "vae": ["1", 2]
    },
    "class_type": "VAEDecode",
    "_meta": { "title": "VAE Decode" }
  },
  "10": {
    "inputs": {
      "filename_prefix": "consistent_character",
      "images": ["9", 0]
    },
    "class_type": "SaveImage",
    "_meta": { "title": "Save Image" }
  }
}
```

## Workflow: ipadapter_face

```json
{
  "1": {
    "inputs": { "ckpt_name": "juggernaut_xl.safetensors" },
    "class_type": "CheckpointLoaderSimple",
    "_meta": { "title": "Load Checkpoint" }
  },
  "2": {
    "inputs": {
      "image": "face_ref.png",
      "upload": "image"
    },
    "class_type": "LoadImage",
    "_meta": { "title": "Load Face Reference" }
  },
  "3": {
    "inputs": { "control_net_name": "ipadapter_vit_base.pth" },
    "class_type": "ControlNetLoader",
    "_meta": { "title": "Load IPAdapter" }
  },
  "4": {
    "inputs": {
      "model": ["1", 0],
      "image": ["2", 0]
    },
    "class_type": "IPAdapterApply",
    "_meta": { "title": "Apply IPAdapter" }
  },
  "5": {
    "inputs": {
      "text": "portrait of beautiful woman, detailed face, cinematic lighting",
      "clip": ["1", 1]
    },
    "class_type": "CLIPTextEncode",
    "_meta": { "title": "Positive Prompt" }
  },
  "6": {
    "inputs": {
      "text": "blurry, deformed, low quality",
      "clip": ["1", 1]
    },
    "class_type": "CLIPTextEncode",
    "_meta": { "title": "Negative Prompt" }
  },
  "7": {
    "inputs": { "width": 512, "height": 768, "batch_size": 1 },
    "class_type": "EmptyLatentImage"
  },
  "8": {
    "inputs": {
      "seed": -1,
      "steps": 30,
      "cfg": 7,
      "sampler_name": "dpmpp_2m",
      "scheduler": "karras",
      "denoise": 1,
      "model": ["4", 0],
      "positive": ["5", 0],
      "negative": ["6", 0],
      "latent_image": ["7", 0]
    },
    "class_type": "KSampler"
  },
  "9": {
    "inputs": { "samples": ["8", 0], "vae": ["1", 2] },
    "class_type": "VAEDecode"
  },
  "10": {
    "inputs": {
      "filename_prefix": "ipadapter_face",
      "images": ["9", 0]
    },
    "class_type": "SaveImage"
  }
}
```

## Параметры

| Параметр | Описание | Рекомендация |
|----------|----------|---------------|
| `weight` | Сила применения (0-2) | 0.7-1.0 |
| `noise` | Шум (только InstantID) | 0.2-0.5 |
| `steps` | Количество шагов | 20-30 |
| `cfg` | CFG scale | 3-7 (Flux: 3-4, SDXL: 6-8) |

## Требования

- **Модели:**
  - Flux или Juggernaut XL
  - InstantID (insightface + model)
  - IPAdapter (опционально)

- **Узлы ComfyUI:**
  - ComfyUI-InstantID
  - ComfyUI-IPAdapter
  - ComfyUI-Advanced-ControlNet
