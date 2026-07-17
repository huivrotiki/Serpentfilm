# Models Reference

Reference for ComfyUI models and checkpoints commonly used with RunPod.

## Checkpoint Models (Base Models)

### Stable Diffusion 1.5
**File:** `v1-5-pruned-emaonly.safetensors`
- Resolution: 512x512 native
- VRAM: 4-6 GB
- Speed: Fast
- Best for: General purpose, older workflows

**Download:**
```bash
wget https://huggingface.co/runwayml/stable-diffusion-v1-5/resolve/main/v1-5-pruned-emaonly.safetensors
```

### Stable Diffusion XL (SDXL)
**File:** `sd_xl_base_1.0.safetensors`
- Resolution: 1024x1024 native
- VRAM: 6-8 GB
- Speed: Medium
- Best for: High quality, 1024px images

**Download:**
```bash
wget https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/resolve/main/sd_xl_base_1.0.safetensors
```

### SDXL Refiner
**File:** `sd_xl_refiner_1.0.safetensors`
- Resolution: 1024x1024
- VRAM: 6-8 GB
- Best for: Image refinement after base generation

**Download:**
```bash
wget https://huggingface.co/stabilityai/stable-diffusion-xl-refiner-1.0/resolve/main/sd_xl_refiner_1.0.safetensors
```

### SDXL Lightning (Fast)
**File:** `sdxl_lightning_4step.safetensors`
- Resolution: 1024x1024
- VRAM: 6-8 GB
- Speed: Very Fast (4 steps!)
- Best for: Quick generations, prototyping

**Download:**
```bash
wget https://huggingface.co/ByteDance/SDXL-Lightning/resolve/main/sdxl_lightning_4step.safetensors
```

### RealVisXL (Photorealistic)
**File:** `realvisxlV40.safetensors`
- Resolution: 1024x1024
- VRAM: 6-8 GB
- Best for: Photorealistic portraits

### DreamShaper XL
**File:** `dreamshaperXL_v21TurboDPMSDE.safetensors`
- Resolution: 1024x1024
- VRAM: 6-8 GB
- Best for: Artistic images, anime style

## LoRA Models

### What is LoRA?
Low-Rank Adaptation models - small files (50-200MB) that modify base model behavior for specific styles or subjects.

### Popular LoRAs

**EpicRealism**
- File: `epicrealism.safetensors`
- Purpose: Photorealistic enhancement
- Weight: 0.5-0.8

**Detail Tweaker**
- File: `add_detail.safetensors`
- Purpose: Add fine details
- Weight: 0.3-0.6

**Film Photography**
- File: `filmgirl.safetensors`
- Purpose: Film photo aesthetic
- Weight: 0.5-0.9

**Anime Style**
- File: `anime_minimalist.safetensors`
- Purpose: Clean anime style
- Weight: 0.6-1.0

## VAE Models

### SD 1.5 VAE
**File:** `vae-ft-mse-840000-ema-pruned.safetensors`
- Better colors and details for SD 1.5

**Download:**
```bash
wget https://huggingface.co/stabilityai/sd-vae-ft-mse-original/resolve/main/vae-ft-mse-840000-ema-pruned.safetensors
```

### SDXL VAE
**File:** `sdxl_vae.safetensors` or `fixFP16ErrorsSDXLLowerVRAMUse_8GB.safetensors`
- Fixes fp16 errors on consumer GPUs
- Better memory efficiency

## ControlNet Models

### Canny Edge
**File:** `control_v11p_sd15_canny.pth`
- Detects edges from input image
- Good for: Maintaining structure/composition

### OpenPose
**File:** `control_v11p_sd15_openpose.pth`
- Detects human poses
- Good for: Character poses, body positions

### Depth
**File:** `control_v11f1p_sd15_depth.pth`
- Estimates depth from image
- Good for: 3D composition, interior design

### Scribble
**File:** `control_v11p_sd15_scribble.pth`
- Uses hand-drawn sketches
- Good for: Quick concept sketches to images

### Tile
**File:** `control_v11f1e_sd15_tile.pth`
- High-quality upscaling
- Good for: Upscaling without artifacts

**Download ControlNet:**
```bash
# From HuggingFace
cd /workspace/ComfyUI/models/controlnet
wget https://huggingface.co/lllyasviel/ControlNet-v1-1/resolve/main/control_v11p_sd15_canny.pth
```

## Upscale Models

### 4x UltraSharp
**File:** `4x-UltraSharp.pth`
- Sharp, detailed upscaling
- Good for: Photos, realistic images

### 4x AnimeSharp
**File:** `4x-AnimeSharp.pth`
- Optimized for anime/cartoon
- Good for: Illustrations, anime art

### 4x NMKD Superscale
**File:** `4x_NMKD-Superscale-SP_178000_G.pth`
- General purpose
- Good for: Mixed content

**Download:**
```bash
cd /workspace/ComfyUI/models/upscale_models
wget https://github.com/Coyote-A/ESRGAN-models/raw/master/models/4x-UltraSharp.pth
```

## Model File Sizes

| Model Type | Typical Size | VRAM Usage |
|------------|--------------|------------|
| SD 1.5 Checkpoint | 4-7 GB | 4-6 GB |
| SDXL Checkpoint | 6-7 GB | 6-8 GB |
| SDXL Lightning | 6-7 GB | 6-8 GB |
| LoRA | 50-200 MB | +100-500 MB |
| VAE | 300-800 MB | +300-500 MB |
| ControlNet | 1-2 GB | +1-2 GB per model |
| Upscale (4x) | 60-200 MB | +500 MB-1 GB |

## Storage Recommendations

### Minimum Setup (20GB)
- 1x SDXL base model
- 1x VAE
- 2-3 LoRAs

### Recommended Setup (50GB)
- 2-3 base models (SDXL variants)
- 2-3 VAEs
- 5-10 LoRAs
- 2-3 ControlNet models
- 2 upscale models

### Professional Setup (100GB+)
- All major base models
- Multiple specialized models
- Full ControlNet collection
- Custom trained models

## Where to Download

### HuggingFace (Recommended)
https://huggingface.co/models

### Civitai (Community Models)
https://civitai.com/

### RunPod Templates
Pre-configured pods with popular models

### Direct Links in ComfyUI Manager
Use "Manager" → "Install Models" in web UI

## Installation Paths

```
/workspace/ComfyUI/models/
├── checkpoints/     # Base models (.safetensors, .ckpt)
├── loras/          # LoRA models
├── vae/            # VAE models
├── controlnet/     # ControlNet models
├── upscale_models/ # Upscale models
└── clip_vision/    # CLIP vision models
```

## Quick Install Script

```bash
#!/bin/bash
cd /workspace/ComfyUI/models

# Create directories
mkdir -p checkpoints loras vae controlnet upscale_models

# Download SDXL Base
cd checkpoints
wget -c https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0/resolve/main/sd_xl_base_1.0.safetensors

# Download VAE
cd ../vae
wget -c https://huggingface.co/stabilityai/sd-vae-ft-mse-original/resolve/main/vae-ft-mse-840000-ema-pruned.safetensors

# Download Upscaler
cd ../upscale_models
wget -c https://github.com/Coyote-A/ESRGAN-models/raw/master/models/4x-UltraSharp.pth

echo "✅ Models installed!"
```

## VRAM Optimization Tips

1. **Use fp16 models** - Half precision saves VRAM
2. **Enable VAE tiling** - For high-res images
3. **Use batch size 1** - If VRAM limited
4. **Unload models** - Use `--normalvram` or `--lowvram` flags
5. **Use xformers** - Memory-efficient attention

```bash
# Launch with optimizations
python main.py --listen 0.0.0.0 --port 8188 --normalvram --xformers
```
