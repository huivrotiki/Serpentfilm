# RunPod Setup Guide

Complete guide for setting up ComfyUI on RunPod.

## 1. Create RunPod Account

1. Go to https://www.runpod.io/
2. Sign up with email or Google account
3. Add payment method (credit card or crypto)
4. Deposit credits ($10-50 to start)

## 2. Deploy ComfyUI Pod

### Using RunPod Templates

1. Go to "Pods" → "Deploy"
2. Select "ComfyUI" template
3. Choose GPU:
   - **RTX 4090** - Fast, good for testing ($0.74/hr)
   - **RTX A6000** - More VRAM ($1.29/hr)
   - **A100** - Best performance ($3.49/hr)
4. Configure:
   - GPU Count: 1
   - Container Disk: 20-50 GB
   - Volume Disk: 50-100 GB (for models)
5. Click "Deploy"

### Using Community Templates

Popular ComfyUI templates:
- `RunPod_Pytorch_2.1` - Base PyTorch with ComfyUI
- `comfyui-worker` - Pre-configured ComfyUI
- Custom templates from community

## 3. Access ComfyUI

Once pod is running:

### Web Interface
```
https://{pod-id}-8188.proxy.runpod.net/
```

### API Endpoint
```
https://{pod-id}-8188.proxy.runpod.net/
```

Connect button → "Connect" → Copy proxy URL

## 4. Upload Models

### Method 1: Web UI Upload
1. Open ComfyUI web interface
2. Go to "Manager" tab
3. Use "Install Models" or "Install Custom Nodes"

### Method 2: Cloud Storage
1. Use RunPod "Volumes"
2. Upload models via RunPod UI
3. Mount volume to `/workspace/ComfyUI/models`

### Method 3: Direct Download
In pod terminal:
```bash
cd /workspace/ComfyUI/models/checkpoints
wget https://civitai.com/api/download/models/MODEL_ID
```

## 5. Configure Network Volume (Recommended)

### Create Network Volume
1. Go to "Storage" → "Network Volumes"
2. Click "New Volume"
3. Name: `comfyui-models`
4. Size: 100-500 GB
5. Create

### Mount to Pod
When deploying pod:
1. Select "Network Volume"
2. Choose `comfyui-models`
3. Mount path: `/workspace/ComfyUI/models`

### Benefits
- Models persist between pod restarts
- Shared across multiple pods
- Faster deployment (no re-download)

## 6. Environment Variables

### Required
```bash
COMFYUI_ENDPOINT=https://xxx-8188.proxy.runpod.net
COMFYUI_API_KEY=optional_if_protected
```

### Optional
```bash
COMFY_OUTPUT_DIR=./outputs
COMFY_WORKFLOW_DIR=./workflows
COMFY_MAX_WORKERS=2
COMFY_TIMEOUT=300
```

## 7. Cost Optimization

### Tips

1. **Use Spot Instances**
   - Up to 80% cheaper
   - Can be interrupted
   - Good for batch processing

2. **Schedule Pods**
   - Run only when needed
   - Use RunPod API to start/stop
   - Automate with scripts

3. **Right-size GPU**
   - 4090 for testing
   - A6000 for production
   - A100 only when needed

4. **Persistent Storage**
   - Use Network Volumes
   - Don't store models in container
   - Saves download time

### Cost Estimation

| GPU | Per Hour | 100 Images* | 
|-----|----------|-------------|
| RTX 4090 | $0.74 | ~$0.50 |
| RTX A6000 | $1.29 | ~$0.90 |
| A100 | $3.49 | ~$2.50 |

*Assuming 20 steps, 1024x1024, ~40 sec/image

## 8. Monitoring

### Check GPU Usage
In pod terminal:
```bash
nvidia-smi
watch -n 1 nvidia-smi
```

### Check ComfyUI Logs
```bash
cd /workspace/ComfyUI
python main.py --listen 0.0.0.0 --port 8188 2>&1 | tee comfy.log
```

### RunPod Dashboard
- Pod status (Running/Stopped)
- GPU utilization
- Network usage
- Cost tracking

## 9. Troubleshooting

### Pod Won't Start
- Check GPU availability
- Try different datacenter region
- Reduce container disk size

### Connection Refused
- Pod must be "Running" (not "Initializing")
- Check correct port (8188 default)
- Verify proxy URL

### Out of Memory
- Reduce batch size
- Lower resolution
- Use fp16/vram optimizations
- Upgrade GPU

### Slow Generation
- Enable fp16 in ComfyUI
- Use TensorRT if available
- Reduce steps (20-30 optimal)
- Check GPU utilization

### Models Not Found
- Verify correct path: `/workspace/ComfyUI/models/`
- Check file permissions
- Re-download if corrupted

## 10. Security

### Enable Authentication
```bash
# In pod terminal
cd /workspace/ComfyUI
python main.py --listen 0.0.0.0 --port 8188 --enable-auth
```

### Use HTTPS Proxy
RunPod provides HTTPS proxy automatically. Never expose direct HTTP.

### API Key Protection
Store in environment variables:
```bash
# .env file
COMFYUI_API_KEY=your_secret_key
```

Never commit keys to git!

## 11. Backup & Restore

### Backup Models
```bash
# Compress models folder
tar -czvf models-backup.tar.gz /workspace/ComfyUI/models/

# Download via RunPod UI or:
gdrive upload models-backup.tar.gz
```

### Backup Workflows
- Export from ComfyUI web UI
- Save workflow JSON files
- Version control with git

### Restore
1. Create new pod
2. Mount network volume
3. Extract backup if needed
