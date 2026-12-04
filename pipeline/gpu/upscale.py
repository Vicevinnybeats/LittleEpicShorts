"""Real-ESRGAN animevideov3 (BSD-3, 2.5 MB): a tiny x4 upscaler made for flat cartoon art, keeps ink lines crisp.

Used on Kaggle after the keyframe and clip stages: 640x1136 stills / 576x1024 clips -> 4x -> resized to the target.
"""
import torch
import torch.nn as nn
import torch.nn.functional as F

URL = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-animevideov3.pth"


class SRVGGNetCompact(nn.Module):
    def __init__(self, feat=64, nconv=16, scale=4):
        super().__init__()
        self.scale = scale
        body = [nn.Conv2d(3, feat, 3, 1, 1), nn.PReLU(feat)]
        for _ in range(nconv):
            body += [nn.Conv2d(feat, feat, 3, 1, 1), nn.PReLU(feat)]
        body += [nn.Conv2d(feat, 3 * scale * scale, 3, 1, 1)]
        self.body = nn.Sequential(*body)
        self.up = nn.PixelShuffle(scale)

    def forward(self, x):
        return self.up(self.body(x)) + F.interpolate(x, scale_factor=self.scale, mode="nearest")


def load(path, device="cpu", half=False):
    sd = torch.load(path, map_location="cpu")
    net = SRVGGNetCompact()
    net.load_state_dict(sd.get("params", sd))
    net = net.eval().to(device)
    return net.half() if half else net


@torch.no_grad()
def upscale(net, rgb, size):
    """rgb: HxWx3 uint8 numpy -> (w, h) uint8 numpy, x4 then area-resized to size."""
    p = next(net.parameters())
    x = torch.from_numpy(rgb).to(p.device, p.dtype).permute(2, 0, 1)[None] / 255.0
    y = net(x).clamp(0, 1)
    y = F.interpolate(y.float(), size=(size[1], size[0]), mode="area")
    return (y[0].permute(1, 2, 0) * 255 + 0.5).byte().cpu().numpy()
